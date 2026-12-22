from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Index, String, func, text
from sqlalchemy.dialects.postgresql import ExcludeConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base
from app.modules.court.models import Court


class Booking(Base):
    __tablename__ = "bookings"
    __table_args__ = (
        # Postgres itself refuses two active bookings that overlap on one court.
        # This holds even if two people press "Book" at the same moment.
        ExcludeConstraint(
            ("court_id", "="),
            (text("tstzrange(start_at, end_at)"), "&&"),
            where=text("status IN ('pending', 'confirmed')"),
            using="gist",
            name="no_overlap",
        ),
        Index("ix_bookings_court_start", "court_id", "start_at"),
        Index("ix_bookings_status_start", "status", "start_at"),
        Index("ix_bookings_phone", "customer_phone"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(12), unique=True)
    court_id: Mapped[int] = mapped_column(ForeignKey("courts.id"))
    # Stored in UTC. Converted to Kathmandu time only when shown.
    start_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    end_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    customer_name: Mapped[str] = mapped_column(String(80))
    customer_phone: Mapped[str] = mapped_column(String(10))
    note: Mapped[str] = mapped_column(String(300), default="")
    status: Mapped[str] = mapped_column(String(10), default="pending")
    total_npr: Mapped[int]
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    court: Mapped[Court] = relationship(lazy="joined")

    @property
    def court_name(self) -> str:
        return self.court.name
