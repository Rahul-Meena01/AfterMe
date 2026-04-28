import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ShieldAlert, KeyRound } from "lucide-react";
import { Navigate } from "react-router-dom";

const RecoveryKit = () => {
  const { user } = useAuth();

  useEffect(() => {
    // Automatically trigger print dialog when page loads
    if (user) {
      setTimeout(() => {
        window.print();
      }, 500);
    }
  }, [user]);

  if (!user) return <Navigate to="/sign-in" />;

  return (
    <div className="min-h-screen bg-white text-black p-10 font-sans print:p-0">
      <div className="max-w-3xl mx-auto border-4 border-black p-12">
        <div className="flex items-center justify-between border-b-2 border-black pb-8 mb-8">
          <div>
            <h1 className="text-4xl font-bold uppercase tracking-widest">AfterMe</h1>
            <p className="text-lg text-gray-600 mt-2">Emergency Recovery Kit</p>
          </div>
          <ShieldAlert className="w-16 h-16 text-black" />
        </div>

        <div className="bg-gray-100 p-6 mb-10 border border-gray-300">
          <h2 className="text-xl font-bold uppercase text-red-600 mb-2">DO NOT LOSE THIS DOCUMENT</h2>
          <p className="text-gray-800 leading-relaxed">
            This document contains the instructions and the master decryption key necessary to access the AfterMe digital vault belonging to <strong>{user.email}</strong>. 
            Because AfterMe uses True Zero-Knowledge Encryption, the company cannot recover or reset this password. If this document is lost, the vault is permanently inaccessible.
          </p>
        </div>

        <div className="mb-12">
          <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <KeyRound className="w-6 h-6" />
            Master Password
          </h3>
          <p className="text-gray-600 mb-6">
            Write your master password in the boxes below. Use a pen and write clearly. 
            Do not store a digital photo of this document.
          </p>
          
          <div className="grid grid-cols-8 gap-2">
            {Array.from({ length: 32 }).map((_, i) => (
              <div key={i} className="h-12 border-2 border-gray-400 rounded flex items-center justify-center text-xl font-mono">
                
              </div>
            ))}
          </div>
        </div>

        <div className="border-t-2 border-black pt-8">
          <h3 className="text-2xl font-bold mb-4">Instructions for the Executor</h3>
          <ol className="list-decimal list-inside space-y-4 text-gray-800 text-lg">
            <li>Go to <strong>https://afterme.app</strong> on a secure computer.</li>
            <li>Log in using the email address: <strong>{user.email}</strong></li>
            <li>When prompted to unlock the vault, carefully type the Master Password written exactly as it appears above.</li>
            <li>The vault will decrypt locally. You will have access to all stored accounts, documents, and instructions.</li>
          </ol>
        </div>

        <div className="mt-16 text-center text-gray-400 text-sm">
          Generated on {new Date().toLocaleDateString()} · Keep in a fireproof safe or safety deposit box.
        </div>
      </div>
    </div>
  );
};

export default RecoveryKit;
