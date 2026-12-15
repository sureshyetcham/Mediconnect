import os
from datetime import timedelta

from django.conf import settings

from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from accounts.models import User
from appointments.models import Appointment, DoctorAvailability
from doctors.models import DoctorProfile, Specialization
from hospitals.models import Hospital
from medical_records.models import Consultation
from prescriptions.models import Prescription, PrescriptionItem


class Command(BaseCommand):
    help = "Load a small set of demo users and sample data for local development / viva demo."

    def handle(self, *args, **options):
        # Public demo passwords must never create an admin on a live server.
        live = not settings.DEBUG
        demo_password = os.getenv("DEMO_PASSWORD")
        if live and not demo_password:
            raise CommandError("Set DEMO_PASSWORD before seeding a live server.")
        # --- specializations ---
        specs = [
            ("Cardiology", "cardiology"),
            ("General Medicine", "general-medicine"),
            ("Pediatrics", "pediatrics"),
            ("Dermatology", "dermatology"),
        ]
        spec_map = {}
        for name, slug in specs:
            spec_map[slug], _ = Specialization.objects.get_or_create(name=name, slug=slug)

        # --- superuser (Django admin login) ---
        if not live and not User.objects.filter(email="admin@mediconnect.local").exists():
            User.objects.create_superuser(email="admin@mediconnect.local", password="Admin@12345", first_name="Site", last_name="Admin")
            self.stdout.write(self.style.SUCCESS("Created admin: admin@mediconnect.local / Admin@12345"))

        # --- hospital ---
        hospital, _ = Hospital.objects.get_or_create(
            name="MediConnect General Hospital",
            defaults={
                "city": "Hyderabad",
                "address_line": "MG Road, Hyderabad",
                "phone": "9876543210",
                "description": "Demo multi-specialty hospital used for local testing.",
            },
        )

        # --- doctor ---
        doctor_user, created = User.objects.get_or_create(
            email="doctor@mediconnect.local",
            defaults={
                "first_name": "Ananya",
                "last_name": "Rao",
                "role": User.Role.DOCTOR,
                "city": "Hyderabad",
                "phone": "9876500001",
            },
        )
        doctor_user.set_password(demo_password or "Doctor@12345")
        doctor_user.save()
        doctor_profile = doctor_user.doctor_profile
        doctor_profile.qualifications = "MBBS, MD (General Medicine)"
        doctor_profile.years_of_experience = 8
        doctor_profile.registration_number = "REG-DEMO-001"
        doctor_profile.consultation_fee = 500
        doctor_profile.hospital = hospital
        doctor_profile.save()
        doctor_profile.specializations.add(spec_map["general-medicine"], spec_map["cardiology"])

        for weekday in range(0, 5):  # Monday-Friday
            DoctorAvailability.objects.get_or_create(
                doctor=doctor_profile,
                weekday=weekday,
                start_time="09:00",
                end_time="13:00",
                defaults={"slot_minutes": 20},
            )

        for slug, first, last in (("pediatrics", "Kiran", "Reddy"), ("dermatology", "Meera", "Iyer")):
            user, _ = User.objects.get_or_create(
                email=f"{slug}@mediconnect.local",
                defaults={"first_name": first, "last_name": last, "role": User.Role.DOCTOR, "city": "Hyderabad"},
            )
            if _:
                user.set_unusable_password()
                user.save()
            user.doctor_profile.hospital = hospital
            user.doctor_profile.save()
            user.doctor_profile.specializations.add(spec_map[slug])

        # --- patient ---
        patient_user, created = User.objects.get_or_create(
            email="patient@mediconnect.local",
            defaults={
                "first_name": "Rahul",
                "last_name": "Sharma",
                "role": User.Role.PATIENT,
                "city": "Hyderabad",
                "phone": "9876500002",
            },
        )
        patient_user.set_password(demo_password or "Patient@12345")
        patient_user.save()
        patient_profile = patient_user.patient_profile
        patient_profile.blood_group = "O+"
        patient_profile.allergies = "None known"
        patient_profile.save()

        # --- one past appointment + consultation + prescription, so the demo has data ---
        past_time = timezone.now() - timedelta(days=3)
        appt, _ = Appointment.objects.get_or_create(
            patient=patient_profile,
            doctor=doctor_profile,
            starts_at=past_time,
            defaults={
                "ends_at": past_time + timedelta(minutes=20),
                "hospital": hospital,
                "status": Appointment.Status.COMPLETED,
                "reason": "Routine checkup",
            },
        )
        consultation, created = Consultation.objects.get_or_create(
            patient=patient_profile,
            doctor=doctor_profile,
            appointment=appt,
            occurred_at=past_time,
            defaults={
                "symptoms": "Mild fever and headache",
                "diagnosis": "Viral fever",
                "treatment_notes": "Advised rest and hydration.",
            },
        )
        rx, created = Prescription.objects.get_or_create(
            patient=patient_profile,
            doctor=doctor_profile,
            consultation=consultation,
            defaults={"notes": "Take after food."},
        )
        if created:
            PrescriptionItem.objects.create(
                prescription=rx, medication_name="Paracetamol", dosage="650mg", frequency="Twice a day", duration="3 days"
            )

        self.stdout.write(self.style.SUCCESS("Demo data ready."))
        self.stdout.write("  Doctor login  -> doctor@mediconnect.local  / Doctor@12345")
        self.stdout.write("  Patient login -> patient@mediconnect.local / Patient@12345")
        self.stdout.write("  Admin login   -> admin@mediconnect.local   / Admin@12345 (Django admin at /admin/)")
