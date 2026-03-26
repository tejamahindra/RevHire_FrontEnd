import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService } from '../../core/services/ai.service';
import { ThemeService } from '../../core/services/theme.service';
interface Message {
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}
@Component({
  selector: 'app-ai-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-assistant.component.html',
  styleUrls: ['./ai-assistant.component.css']
})
export class AIAssistantComponent implements OnInit {
  isOpen = false;
  userInput = '';
  messages: Message[] = [
    { text: 'Hello! I am your TinyLlama assistant. How can I help you today?', sender: 'ai', timestamp: new Date() }
  ];
  isLoading = false;
  constructor(
    private aiService: AiService,
    public themeService: ThemeService
  ) { }
  ngOnInit(): void { }
  toggleChat() {
    this.isOpen = !this.isOpen;
  }
  sendMessage() {
    if (!this.userInput.trim()) return;
    const userMessage: Message = {
      text: this.userInput,
      sender: 'user',
      timestamp: new Date()
    };
    this.messages.push(userMessage);
    const prompt = this.userInput;
    this.userInput = '';
    this.isLoading = true;
    this.aiService.getAIResponse(prompt).subscribe({
      next: (res: any) => {
        this.messages.push({
          text: res.response,
          sender: 'ai',
          timestamp: new Date()
        });
        this.isLoading = false;
      },
      error: (err: any) => {
        this.messages.push({
          text: 'I am sorry, I am having trouble connecting to my brain right now.',
          sender: 'ai',
          timestamp: new Date()
        });
        this.isLoading = false;
      }
    });
  }
}
