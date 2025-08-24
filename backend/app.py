import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from models import db, Asset
from sqlalchemy.exc import IntegrityError

def create_app():
    app = Flask(__name__)
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL", "sqlite:///assets.db")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["JSON_AS_ASCII"] = False

    db.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    with app.app_context():
        db.create_all()

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify({"status": "ok"}), 200

    @app.route("/api/assets", methods=["GET"])
    def list_assets():
        """List assets with optional search and pagination."""
        q = request.args.get("q", "", type=str).strip().lower()
        page = request.args.get("page", 1, type=int)
        page_size = request.args.get("page_size", 50, type=int)

        query = Asset.query
        if q:
            like = f"%{q}%"
            query = query.filter(
                (Asset.name.ilike(like)) |
                (Asset.category.ilike(like)) |
                (Asset.owner.ilike(like)) |
                (Asset.status.ilike(like)) |
                (Asset.location.ilike(like)) |
                (Asset.serial_number.ilike(like))
            )
        total = query.count()
        items = query.order_by(Asset.created_at.desc()) \
                     .offset((page - 1) * page_size).limit(page_size).all()
        return jsonify({
            "items": [a.to_dict() for a in items],
            "total": total,
            "page": page,
            "page_size": page_size
        })

    @app.route("/api/assets/<int:asset_id>", methods=["GET"])
    def get_asset(asset_id):
        asset = Asset.query.get_or_404(asset_id)
        return jsonify(asset.to_dict())

    @app.route("/api/assets", methods=["POST"])
    def create_asset():
        data = request.get_json(force=True) or {}
        try:
            asset = Asset.from_payload(data)
            db.session.add(asset)
            db.session.commit()
            return jsonify(asset.to_dict()), 201
        except IntegrityError as e:
            db.session.rollback()
            return jsonify({"error": "Asset with same serial_number already exists"}), 400
        except ValueError as e:
            return jsonify({"error": str(e)}), 400

    @app.route("/api/assets/<int:asset_id>", methods=["PUT", "PATCH"])
    def update_asset(asset_id):
        asset = Asset.query.get_or_404(asset_id)
        data = request.get_json(force=True) or {}
        try:
            asset.update_from_payload(data)
            db.session.commit()
            return jsonify(asset.to_dict())
        except IntegrityError:
            db.session.rollback()
            return jsonify({"error": "Asset with same serial_number already exists"}), 400
        except ValueError as e:
            return jsonify({"error": str(e)}), 400

    @app.route("/api/assets/<int:asset_id>", methods=["DELETE"])
    def delete_asset(asset_id):
        asset = Asset.query.get_or_404(asset_id)
        db.session.delete(asset)
        db.session.commit()
        return jsonify({"status": "deleted", "id": asset_id})

    return app

if __name__ == "__main__":
    from dotenv import load_dotenv
    load_dotenv()
    app = create_app()
    port = int(os.getenv("PORT", "5001"))
    app.run(host="0.0.0.0", port=port, debug=True)
