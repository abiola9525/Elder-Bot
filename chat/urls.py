from django.urls import path
from . import views

app_name = 'chat'

urlpatterns = [
    path('', views.chat_view, name='chat'),
    path('api/send/', views.send_message, name='send_message'),
    path('api/last/', views.get_last_message, name='get_last_message'),
]
