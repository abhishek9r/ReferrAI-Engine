from rest_framekwork import serializers
from .models import User

class UserSerializer(serializers.ModelSerializer):
    password = serializers.charfield(write_only = True)

    class Meta:
        model = User
        fields = ['email', 'full_name', 'password']

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)