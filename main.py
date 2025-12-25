from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete
from datetime import datetime
from beauty_salon.database import engine, get_db, Base
from models import Appointment
from schemas import AppointmentCreate, AppointmentUpdate, AppointmentResponse

app = FastAPI(title="BeautySalon number ONE")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

async def create_tables():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

@app.on_event("startup")
async def startup_event():
    await create_tables()

@app.get("/appointments/", response_model=list[AppointmentResponse])
async def get_all_appointments(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Appointment))
    appointments = result.scalars().all()
    return appointments

@app.get("/appointments/{appointment_id}", response_model=AppointmentResponse)
async def get_appointment(appointment_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Appointment).where(Appointment.id == appointment_id))
    appointment = result.scalar_one_or_none()
    if not appointment:
        raise HTTPException(status_code=404, detail="данной заявки не существует")
    return appointment

@app.post("/appointments/", response_model=AppointmentResponse)
async def create_appointment(appointment_data: AppointmentCreate, db: AsyncSession = Depends(get_db)):
    new_appointment = Appointment(
        client_name=appointment_data.client_name,
        service_type=appointment_data.service_type,
        appointment_date=appointment_data.appointment_date,
        phone_number=appointment_data.phone_number,
        notes=appointment_data.notes,
        created_at=datetime.now()
    )

    db.add(new_appointment)
    await db.commit()
    await db.refresh(new_appointment)
    return new_appointment

@app.delete("/appointments/{appointment_id}")
async def delete_appointment(appointment_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Appointment).where(Appointment.id == appointment_id))
    appointment = result.scalar_one_or_none()
    if not appointment:
        raise HTTPException(status_code=404, detail="данной заявки не существует")

    await db.execute(delete(Appointment).where(Appointment.id == appointment_id))
    await db.commit()
    return {"message": "удаление заявки"}

@app.put("/appointments/{appointment_id}/date")
async def update_appointment_date(
        appointment_id: int,
        update_data: AppointmentUpdate,
        db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Appointment).where(Appointment.id == appointment_id))
    appointment = result.scalar_one_or_none()
    if not appointment:
        raise HTTPException(status_code=404, detail="данной заявки не существует")
    appointment.appointment_date = update_data.appointment_date
    await db.commit()
    await db.refresh(appointment)
    return appointment

@app.get("/")
async def root():
    return {"message": "BeautySalon работает!!! :)"}

@app.get("/test-date")
async def test_date():
    return {"current_time": datetime.now()}