"use client";

import { UserIdInput } from "@/components/chat/UserIdInput";
import { SessionSelector } from "@/components/chat/SessionSelector";
import { useChatContext } from "@/components/chat/ChatProvider";

/**
 * ChatHeader - User and session management interface
 * Extracted from ChatMessagesView header section
 * Handles user ID input and session selection
 */
export function ChatHeader(): React.JSX.Element {
  const {
    userId,
    sessionId,
    handleUserIdChange,
    handleUserIdConfirm,
    handleSessionSwitch,
    handleCreateNewSession,
  } = useChatContext();

  return (
    <div className="relative z-10 flex-shrink-0 border-b border-blue-200/50 bg-white/90 backdrop-blur-sm shadow-sm">
      <div className="max-w-5xl mx-auto w-full flex justify-between items-center p-4">
        {/* Left side - Bank branding */}
        <div className="flex flex-col items-center gap-1">
          <img 
            src="https://ci3.googleusercontent.com/meips/ADKq_NbL7NrEqQAbAV8JDhLOPsr-GpiuimHnuX7S9RpcrwIl24pi-v847xpbbtIg9vPnOTW_Pswg7IesHzHoGmpZmY_CspmXz_Hsr1zxOaj9DGZnQb0j0FzSUUdWas_WNMf4wnjmJMVsths=s0-d-e1-ft#https://imgsslscl.masterbase.com/v1/bancointernmktcl/b/cuotas/logo-banco-azul.png"
            alt="Banco Internacional - Logo"
            className="h-8 w-auto object-contain"
            onError={(e) => {
              // Fallback if image fails to load
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const fallback = document.createElement('div');
              fallback.className = 'w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center shadow-md';
              fallback.innerHTML = '<span class="text-white font-bold text-sm">BI</span>';
              target.parentNode?.appendChild(fallback);
            }}
          />
          <p className="text-xs text-gray-600">Powered by Google Gemini</p>
        </div>

        {/* Right side - User controls */}
        <div className="flex items-center gap-4">
          {/* User ID Management */}
          <UserIdInput
            currentUserId={userId}
            onUserIdChange={handleUserIdChange}
            onUserIdConfirm={handleUserIdConfirm}
            className="text-xs"
          />

          {/* Session Management */}
          {userId && (
            <SessionSelector
              currentUserId={userId}
              currentSessionId={sessionId}
              onSessionSelect={handleSessionSwitch}
              onCreateSession={handleCreateNewSession}
              className="text-xs"
            />
          )}
        </div>
      </div>
    </div>
  );
}
