from rest_framework.permissions import BasePermission, AllowAny

class AllowPublic(BasePermission):
    """
    Allow access to any request, authenticated or not.
    Use for endpoints like forgot-password that must be accessible without login.
    """
    def has_permission(self, request, view):
        return True

class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'ADMIN'


class IsHR(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'HR'


class IsEmployee(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'EMPLOYEE'


class IsHRorAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['HR', 'ADMIN']


class IsAnyUser(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['EMPLOYEE', 'HR', 'ADMIN']


class IsProfileOwnerOrAdmin(BasePermission):
    """
    Allows full access to Admins, HRs editing Employees, 
    and Users editing their own profile.
    """
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'ADMIN':
            return True
        if request.user.role == 'HR' and obj.role == 'EMPLOYEE':
            return True
        return obj == request.user
