from common.models import AccessLog


def write_access_log(*, actor, action, resource_type, resource_id="", patient_user=None):
    """Create one audit-log row. Called from views after a meaningful action."""
    return AccessLog.objects.create(
        actor=actor,
        patient_user=patient_user,
        action=action,
        resource_type=resource_type,
        resource_id=str(resource_id) if resource_id else "",
    )
