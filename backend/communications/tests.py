from django.test import TestCase
from django.contrib.auth import get_user_model
from communications.models import GeneratedMessage

User = get_user_model()

class CommunicationsTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email="test@example.com", password="password")

    def test_create_message(self):
        msg = GeneratedMessage.objects.create(
            user=self.user,
            recipient="Test Recipient",
            company="Test Company",
            role="Test Role",
            content="Test Content",
            is_sent=True
        )
        self.assertEqual(GeneratedMessage.objects.count(), 1)
        self.assertEqual(msg.recipient, "Test Recipient")
        self.assertTrue(msg.is_sent)
