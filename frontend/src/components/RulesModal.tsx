import { motion, AnimatePresence } from 'framer-motion';
import { X, Mic, CheckCircle2, ShieldAlert } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RulesModal({ isOpen, onClose }: RulesModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-zinc-900 border border-white/10 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar flex-1">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-rose-400">
                How to Play WhisperWord
              </h2>
              <button 
                onClick={onClose}
                className="text-zinc-500 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-6 text-zinc-300">
              
              <section className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-3">
                  <ShieldAlert className="text-rose-400" />
                  Game Objective
                </h3>
                <p className="leading-relaxed">
                  In WhisperWord, all players receive a secret word—except for the <strong>Imposter(s)</strong>, who receive nothing. 
                  The crew's goal is to find the Imposter. The Imposter's goal is to blend in and survive the vote!
                </p>
              </section>

              <section className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-3">
                  <CheckCircle2 className="text-emerald-400" />
                  Basic Rules
                </h3>
                <ul className="list-disc list-inside space-y-2 text-sm md:text-base marker:text-emerald-500">
                  <li><strong>Description Phase:</strong> Players take turns typing <i>one single clue</i> describing the secret word.</li>
                  <li><strong>Blend In:</strong> If you are the Imposter, pay attention to everyone else's hints and try to fake a believable clue!</li>
                  <li><strong>Voting Phase:</strong> Once everyone has given their clue, players discuss and vote who they think the Imposter is.</li>
                  <li><strong>Don't Be Too Obvious:</strong> If the crew's clues are too easy, the Imposter will immediately figure out the word!</li>
                </ul>
              </section>

              <section className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-3">
                  <Mic className="text-indigo-400" />
                  Controls & Voice Chat
                </h3>
                <p className="leading-relaxed text-sm md:text-base">
                  Voice chat is automatically enabled when you join a room natively peer-to-peer! 
                  Use the <strong>Mic icon</strong> at the top right of your screen during an active game to mute/unmute yourself at any time to interrogate players.
                </p>
              </section>

            </div>
          </div>

          <div className="p-6 bg-black/40 border-t border-white/5 flex justify-end">
            <button 
              onClick={onClose}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all active:scale-[0.98] w-full md:w-auto"
            >
              Got it, let's play!
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
