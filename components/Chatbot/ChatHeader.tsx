import { IoClose } from "react-icons/io5";

export default function ChatHeader ( { onClose }: { onClose: () => void } ) {
  return (
    <div className="p-3 font-semibold bg-gray-800 text-white  rounded-t-lg inline-flex items-center justify-between">
      <span className="text-sm">👋🏻 Welcome to my portfolio chatbot!</span>

      {/* Close icon only on small devices */}
      <button
        onClick={onClose}
        className="block sm:hidden text-white hover:text-gray-300 text-xl"
        aria-label="Close chatbot"
      >
        <IoClose />
      </button>
    </div>
  );
}
