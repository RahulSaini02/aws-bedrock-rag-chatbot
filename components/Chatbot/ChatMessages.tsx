"use client";
import { useEffect, useRef } from "react";
import { GoDependabot } from "react-icons/go";
import ReactMarkdown from "react-markdown";

export default function ChatMessages ( {
  messages,
  isLoading
}: {
  messages: { role: string; content: string }[];
  isLoading: boolean;
} ) {
  const scrollRef = useRef<HTMLDivElement | null>( null );

  useEffect( () => {
    scrollRef.current?.scrollIntoView( { behavior: "smooth" } );
  }, [messages, isLoading] );

  return (
    <div className="flex-1 p-3 overflow-y-auto space-y-4 text-sm text-gray-800">
      {messages.length === 0 ? (
        <div className="flex items-start space-x-2 max-w-md text-sm text-gray-800">
          <div className="bg-gray-100 p-2 rounded-full">
            <GoDependabot className="h-6 w-6 text-gray-700" />
          </div>
          <div className="bg-gray-100 p-3 rounded-2xl rounded-tl-none">
            I’m here to help you explore my work through intelligent Q&A. Whether you&apos;re curious about my data projects, tech stack, or professional experience — just ask!
          </div>
        </div>
      ) : (
        <>
          {messages.map( ( msg, i ) =>
            msg.role === "user" ? (
              <div
                key={i}
                className="p-3 rounded-2xl rounded-br-none text-sm max-w-xs break-words w-fit bg-blue-500 text-white self-end ml-auto"
              >
                {msg.content}
              </div>
            ) : (
              <div
                key={i}
                className="flex items-start space-x-2 max-w-md text-sm text-gray-800 mr-auto"
              >
                <div className="bg-gray-100 p-2 rounded-full">
                  <GoDependabot className="h-6 w-6 text-gray-700" />
                </div>
                <div className="bg-gray-100 p-3 rounded-2xl rounded-tl-none prose prose-sm text-left text-sm max-w-xs break-words w-fit">
                  <ReactMarkdown
                    components={{
                      img: () => null, // Remove image rendering
                    }}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              </div>
            )
          )}

          {isLoading && (
            <div className="flex items-start space-x-2 max-w-md text-sm text-gray-800 mr-auto">
              <div className="bg-gray-100 p-2 rounded-full">
                <GoDependabot className="h-6 w-6 text-gray-700" />
              </div>
              <div className="bg-gray-100 p-3 rounded-2xl rounded-tl-none flex items-center space-x-1">
                <span className="h-2 w-2 bg-gray-500 rounded-full animate-bounce [animation-delay:.1s]" />
                <span className="h-2 w-2 bg-gray-500 rounded-full animate-bounce [animation-delay:.2s]" />
                <span className="h-2 w-2 bg-gray-500 rounded-full animate-bounce [animation-delay:.3s]" />
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </>
      )}
    </div>
  );
}
