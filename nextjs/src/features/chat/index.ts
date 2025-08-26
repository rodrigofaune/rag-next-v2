/*
Chat Feature Module

Exports all chat-related functionality including components and hooks.
*/

// Components
export { default as ChatInterface } from './components/ChatInterface'
export { ConnectionStatus } from './components/ConnectionStatus'
export { Message } from './components/Message'
export { MessageInput } from './components/MessageInput'
export { MessageList } from './components/MessageList'
export { TypingIndicator } from './components/TypingIndicator'
export { WelcomeMessage } from './components/WelcomeMessage'

// Hooks
export { useChatMessages } from './hooks/useChatMessages'
export { useChatSession } from './hooks/useChatSession'
export { useStreamingApi } from './hooks/useStreamingApi'