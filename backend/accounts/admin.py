from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from accounts.models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("email", "role", "city", "is_active", "is_staff")
    ordering = ("email",)
    fieldsets = BaseUserAdmin.fieldsets + (("MediConnect", {"fields": ("role", "phone", "city")}),)
    add_fieldsets = BaseUserAdmin.add_fieldsets + (("MediConnect", {"fields": ("email", "role")}),)
