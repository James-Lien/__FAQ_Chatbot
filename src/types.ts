export interface MessagePart {
  text: string;
}

export interface Message {
  role: "user" | "model";
  parts: MessagePart[];
}

export interface PresetInstruction {
  id: string;
  name: string;
  avatar: string;
  description: string;
  systemInstruction: string;
  quickPrompts: string[];
}
