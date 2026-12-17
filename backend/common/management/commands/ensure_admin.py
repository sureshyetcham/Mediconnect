import os

from django.core.management.base import BaseCommand

from accounts.models import User


class Command(BaseCommand):
    help = "Create or update the admin user from ADMIN_EMAIL and ADMIN_PASSWORD."

    def handle(self, *args, **options):
        email = os.getenv("ADMIN_EMAIL")
        password = os.getenv("ADMIN_PASSWORD")
        if not email or not password:
            self.stdout.write("ADMIN_EMAIL / ADMIN_PASSWORD not set, skipping.")
            return
        user = User.objects.filter(email=email).first()
        if user:
            user.is_staff = user.is_superuser = True
            user.role = User.Role.ADMIN
            user.set_password(password)
            user.save()
        else:
            User.objects.create_superuser(email=email, password=password, first_name="Site", last_name="Admin")
        self.stdout.write(self.style.SUCCESS(f"Admin ready: {email}"))