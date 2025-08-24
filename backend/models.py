from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func
from datetime import datetime

db = SQLAlchemy()

class Asset(db.Model):
    __tablename__ = "assets"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    category = db.Column(db.String(80), nullable=False, default="General")
    serial_number = db.Column(db.String(120), unique=True, nullable=True)
    purchase_date = db.Column(db.Date, nullable=True)
    cost = db.Column(db.Float, nullable=True)
    owner = db.Column(db.String(120), nullable=True)
    location = db.Column(db.String(120), nullable=True)
    status = db.Column(db.String(40), nullable=False, default="Active")  # Active, In Repair, Retired
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, server_default=func.now())
    updated_at = db.Column(db.DateTime, nullable=False, server_default=func.now(), onupdate=func.now())

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "category": self.category,
            "serial_number": self.serial_number,
            "purchase_date": self.purchase_date.isoformat() if self.purchase_date else None,
            "cost": self.cost,
            "owner": self.owner,
            "location": self.location,
            "status": self.status,
            "notes": self.notes,
            "created_at": self.created_at.isoformat() if isinstance(self.created_at, datetime) else str(self.created_at),
            "updated_at": self.updated_at.isoformat() if isinstance(self.updated_at, datetime) else str(self.updated_at),
        }

    @staticmethod
    def from_payload(data):
        name = (data.get("name") or "").strip()
        if not name:
            raise ValueError("name is required")

        asset = Asset(
            name=name,
            category=(data.get("category") or "General").strip(),
            serial_number=(data.get("serial_number") or None),
            cost=float(data["cost"]) if data.get("cost") not in (None, "") else None,
            owner=(data.get("owner") or None),
            location=(data.get("location") or None),
            status=(data.get("status") or "Active").strip(),
            notes=(data.get("notes") or None),
        )
        pd = data.get("purchase_date")
        if pd:
            try:
                asset.purchase_date = datetime.fromisoformat(pd).date()
            except Exception:
                raise ValueError("purchase_date must be ISO format YYYY-MM-DD")
        return asset

    def update_from_payload(self, data):
        for field in ["name", "category", "serial_number", "owner", "location", "status", "notes"]:
            if field in data:
                val = data[field]
                if isinstance(val, str):
                    val = val.strip()
                setattr(self, field, val if val != "" else None)
        if "cost" in data:
            self.cost = float(data["cost"]) if data["cost"] not in (None, "") else None
        if "purchase_date" in data:
            pd = data["purchase_date"]
            if pd:
                from datetime import datetime
                try:
                    self.purchase_date = datetime.fromisoformat(pd).date()
                except Exception:
                    raise ValueError("purchase_date must be ISO format YYYY-MM-DD")
            else:
                self.purchase_date = None
