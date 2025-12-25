from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class AppointmentCreate(BaseModel):
    client_name: str
    service_type: str
    appointment_date: datetime
    phone_number: Optional[str] = None
    notes: Optional[str] = None

class AppointmentUpdate(BaseModel):
    appointment_date: datetime

class AppointmentResponse(BaseModel):
    id: int
    client_name: str
    service_type: str
    appointment_date: datetime
    phone_number: Optional[str]
    notes: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True