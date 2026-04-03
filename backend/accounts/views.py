# accounts/views.py
from django.conf import settings
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.http import HttpResponse
from rest_framework.views import APIView
from .models import User
from .serializers import UserSerializer, RegisterSerializer
from accounts.permissions import IsAdmin, IsHR, IsHRorAdmin, IsAnyUser, IsProfileOwnerOrAdmin, AllowPublic
from hr.utils import send_brevo_email
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str

# ----------------- HOME -----------------
def home(request):
    return HttpResponse("ERP Backend Running")

from rest_framework.parsers import MultiPartParser, FormParser

# ----------------- REGISTRATION -----------------
class RegisterView(generics.CreateAPIView):
    """
    Single registration endpoint:
    - Admin can create HR only
    - HR can create Employee only
    """
    serializer_class = RegisterSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def create(self, request, *args, **kwargs):
        requested_role = request.data.get('role')

        # ---------- PERMISSION CHECK ----------
        if request.user.role == 'ADMIN':
            if requested_role not in ['HR', 'EMPLOYEE']:
                return Response({"error": "Admin can only create HR or Employee accounts"}, status=400)
        elif request.user.role == 'HR':
            if requested_role != 'EMPLOYEE':
                return Response({"error": "HR can only create Employee accounts"}, status=400)
        else:
            return Response({"error": "You do not have permission to create users"}, status=403)

        # ---------- CREATE USER ----------
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        return Response({
            "message": f"{requested_role} registered successfully",
            "user": UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)

# ----------------- USER LIST -----------------
class AdminUserListView(generics.ListAPIView):
    """
    Admin can view all HR + Employees
    """
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, IsHRorAdmin]

    def get_queryset(self):
        return User.objects.filter(role__in=['HR', 'EMPLOYEE'])


class HRUserListView(generics.ListAPIView):
    """
    Admin and HR can view Employees only
    """
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, IsHRorAdmin]

    def get_queryset(self):
        return User.objects.filter(role='EMPLOYEE')


# ----------------- USER DETAIL -----------------
class UserDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Admin can view/update/delete any HR or Employee
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, IsProfileOwnerOrAdmin]
    lookup_field = 'username'
    lookup_url_kwarg = 'username'

# ----------------- CURRENT USER -----------------
class CurrentUserView(APIView):
    """
    Returns the currently logged-in user's profile and role.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

# ----------------- PASSWORD RESET -----------------
class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        if not email:
            return Response({"error": "Email is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # We return success even if user doesn't exist for security (avoid enumeration)
            return Response({"message": "If this email is registered, a reset link has been sent."}, status=status.HTTP_200_OK)

        token = default_token_generator.make_token(user)
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        
        # In a real app, this should be the frontend URL
        reset_link = f"http://localhost:3000/reset-password/{uid}/{token}"

        subject = "Reset Your Password - Nexus ERP"
        html_content = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
            <h2 style="color: #2563eb; text-align: center;">Nexus ERP Password Reset</h2>
            <p>Hello,</p>
            <p>You requested to reset your password. Click the button below to set a new one:</p>
            <div style="text-align: center; margin: 30px 0;">
                <a href="{reset_link}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
            </div>
            <p>If you didn't request this, you can safely ignore this email.</p>
            <p>This link will expire in 24 hours.</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
            <p style="font-size: 12px; color: #64748b; text-align: center;">Nexus ERP System</p>
        </div>
        """
        
        success = send_brevo_email([email], subject, html_content)
        if success:
            return Response({"message": "Reset link sent successfully"}, status=status.HTTP_200_OK)
        else:
            return Response({"error": "Failed to send reset link. Please try again later."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        uidb64 = request.data.get('uid')
        token = request.data.get('token')
        new_password = request.data.get('new_password')

        if not all([uidb64, token, new_password]):
            return Response({"error": "All fields (uid, token, new_password) are required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = User.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            return Response({"error": "Invalid reset link"}, status=status.HTTP_400_BAD_REQUEST)

        if default_token_generator.check_token(user, token):
            user.set_password(new_password)
            user.save()
            return Response({"message": "Password reset successfully"}, status=status.HTTP_200_OK)
        else:
            return Response({"error": "Reset link is invalid or has expired"}, status=status.HTTP_400_BAD_REQUEST)
