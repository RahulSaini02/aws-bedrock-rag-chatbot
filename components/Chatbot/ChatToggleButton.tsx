"use client";
import { BsChat } from "react-icons/bs";

export default function ChatToggleButton ( { isOpen, setIsOpen }: { isOpen: boolean; setIsOpen: ( v: boolean ) => void } ) {
  return (
    <button
      onClick={() => setIsOpen( !isOpen )}
      className="group fixed bottom-6 right-6 bg-gray-700 text-white inline-flex items-center justify-center rounded-full shadow-lg z-50 transition-all duration-1000 ease-out p-4"
    >
      <BsChat className="h-6 w-6" />
      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full shadow">
        AI
      </span>
    </button>
  );
}
