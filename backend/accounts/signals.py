from django.db.models.signals import post_save
from django.dispatch import receiver

from accounts.models import User


@receiver(post_save, sender=User)
def create_role_profile(sender, instance, created, **kwargs):
    """Automatically create the matching profile row when a user registers."""
    if not created:
        return
    if instance.role == User.Role.PATIENT:
        from patients.models import PatientProfile

        PatientProfile.objects.get_or_create(user=instance)
    elif instance.role == User.Role.DOCTOR:
        from doctors.models import DoctorProfile

        DoctorProfile.objects.get_or_create(user=instance)
