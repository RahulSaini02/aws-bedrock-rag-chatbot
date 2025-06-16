export default function ChatInput ( {
  input,
  setInput,
  sendMessage,
}: {
  input: string;
  setInput: ( value: string ) => void;
  sendMessage: () => void;
} ) {
  return (
    <div className="p-3 border-t flex">
      <input
        type="text"
        className="flex-1 border rounded p-2 text-base focus:outline-none focus:ring-2 focus:ring-gray-700 text-gray-800"
        placeholder="Ask a question..."
        value={input}
        onChange={( e ) => setInput( e.target.value )}
        onKeyDown={( e ) => e.key === "Enter" && sendMessage()}
      />
      <button
        onClick={sendMessage}
        className="ml-2 px-3 bg-gray-700 hover:bg-gray-900 text-white rounded"
      >
        Send
      </button>
    </div>
  );
}
