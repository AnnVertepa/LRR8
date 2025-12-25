from sqlalchemy import Column, Integer, String, DateTime, Text
from beauty_salon.database import Base


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    client_name = Column(String)
    service_type = Column(String)
    appointment_date = Column(DateTime)
    phone_number = Column(String)
    notes = Column(Text)
    created_at = Column(DateTime)