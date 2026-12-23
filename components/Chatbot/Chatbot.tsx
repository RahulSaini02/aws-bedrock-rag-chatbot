"use client";
import { useEffect, useState } from "react";
import ChatToggleButton from "./ChatToggleButton";
import ChatHeader from "./ChatHeader";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import { MdAutoDelete } from "react-icons/md";
import SuggestedQuestions from "./SuggestedQuestions";

import { motion, AnimatePresence } from "framer-motion";
import { staticAnswers } from "@/utils/StaticAnswers";


export default function Chatbot () {
  const [isOpen, setIsOpen] = useState( false );
  const [messages, setMessages] = useState<{ role: string; content: string }[]>( [] );
  const [input, setInput] = useState( "" );
  const [isLoading, setIsLoading] = useState( false );

  // Send messages
  const sendMessage = async ( customInput?: string ) => {
    const question = typeof customInput === "string" ? customInput : input;
    if ( !question.trim() ) return;

    const newMessages = [...messages, { role: "user", content: question }];
    setMessages( newMessages );
    setInput( "" );
    setIsLoading( true );

    // Show static predefined answer if exists
    if ( staticAnswers[question] ) {
      setMessages( [...newMessages, { role: "assistant", content: staticAnswers[question] }] );
      setIsLoading( false );
      return;
    }

    // Skip API and show fallback message
    setMessages( [
      ...newMessages,
      {
        role: "assistant",
        content:
          "⚠️ My knowledge base is currently turned off to reduce cloud usage costs.\n\nYou can still ask me predefined questions about my skills, experience, and projects — or check out my full portfolio at [rahulsaini-portfolio-sandy.vercel.app](https://rahulsaini-portfolio-sandy.vercel.app/)!",
      },
    ] );
    setIsLoading( false );

    /*try {
      const res = await fetch( "/api/query-bedrock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify( { userInput: question } ),
      } );


      if ( res.status == 429 ) {
        // Rate limit exceeded
        setMessages( [
          ...newMessages,
          {
            role: "assistant",
            content: "⚠️ You’ve hit the rate limit. Please try again in 60 seconds.",
          },
        ] );
        return;
      }

      if ( !res.ok ) throw new Error( "Unexpected server error" );

      const data = await res.json();
      const aiReply = data.response?.generation || "Sorry, I couldn't generate a response.";
      setMessages( [...newMessages, { role: "assistant", content: aiReply }] );
    } catch ( error ) {
      console.log( "Error: ", error )
      setMessages( [
        ...newMessages,
        { role: "assistant", content: "⚠️ Something went wrong. Please try again." },
      ] );
    } finally {
      setIsLoading( false );
    } */
  };

  // Clear messages from use-state and local storage
  const clearMessages = () => {
    setMessages( [] )
    localStorage.setItem( "chatbot-messages", JSON.stringify( [] ) );
  }

  // Load messages from local storage
  useEffect( () => {
    const storedMessages = localStorage.getItem( "chatbot-messages" );
    if ( storedMessages ) {
      setMessages( JSON.parse( storedMessages ) );
    }
  }, [] );

  // Update messages in local storage
  useEffect( () => {
    localStorage.setItem( "chatbot-messages", JSON.stringify( messages ) );
  }, [messages] );

  // Lock body scroll when chatbot is open
  useEffect( () => {
    if ( isOpen && window.innerWidth < 768 ) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen] );
  return (
    <>
      <ChatToggleButton isOpen={isOpen} setIsOpen={setIsOpen} />
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 0.3 }}
            className={`
              fixed z-50 flex flex-col shadow-xl bg-white
              bottom-24 right-6
              rounded-lg overflow-hidden
              w-[90vw] h-[500px]
              md:w-[400px]            // medium screens
              lg:w-[400px] lg:h-[600px]
          `}
          >
            <ChatHeader onClose={() => setIsOpen( false )} />
            <ChatMessages messages={messages} isLoading={isLoading} />
            {messages.length === 0 && !isLoading ? (
              <SuggestedQuestions onSelect={sendMessage} />
            ) : <button
              onClick={clearMessages}
              className="text-xs text-gray-600 hover:text-red-500 self-center mt-1 p-1 bg-gray-100 w-full font-semibold inline-flex justify-center items-center space-x-2"
            >
              <MdAutoDelete className="h-4 w-4" />
              Clear chat history
            </button>}
            <ChatInput input={input} setInput={setInput} sendMessage={sendMessage} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
