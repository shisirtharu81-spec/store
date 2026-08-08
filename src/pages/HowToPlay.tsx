import React from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Download, MonitorPlay, LogIn, Swords } from 'lucide-react';
import { useStore } from '../store/useStore';

export function HowToPlay() {
  const { settings } = useStore();
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);

  const steps = [
    {
      icon: Download,
      title: "1. Launch Minecraft",
      desc: "Open your Minecraft launcher and select version 1.20+."
    },
    {
      icon: MonitorPlay,
      title: "2. Add Server",
      desc: "Go to Multiplayer, click 'Add Server', and name it VolexMC."
    },
    {
      icon: LogIn,
      title: "3. Enter IP Address",
      desc: `Type '${settings.serverIp}' as the Server Address and click Done.`
    },
    {
      icon: Swords,
      title: "4. Join and Play",
      desc: "Double click the server to join our amazing world!"
    }
  ];

  return (
    <div className="pt-32 pb-24 min-h-screen relative overflow-hidden z-10">
      
      {/* Background decoration */}
      <motion.div 
        style={{ y }}
        className="absolute top-40 right-20 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px] -z-10"
      />

      <div className="max-w-5xl mx-auto px-4 md:px-8">
        
        <div className="text-center mb-24">
          <h1 className="text-5xl md:text-7xl font-black text-white glow-text mb-6">HOW TO <span className="text-purple-500">PLAY</span></h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto">
            Ready to join the ultimate Minecraft adventure? Follow these simple steps to connect to our server.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative">
          
          {/* Connecting line */}
          <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-purple-500/30 to-transparent -translate-y-1/2 z-0" />
          
          {steps.map((step, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: index * 0.2, duration: 0.6 }}
              className="glass-panel p-10 rounded-3xl relative z-10 border border-purple-500/20 group hover:border-purple-500/50 transition-all duration-500 hover:-translate-y-2"
            >
              <div className="absolute -top-6 -left-6 text-6xl font-black text-white/5 group-hover:text-purple-500/10 transition-colors duration-500 pointer-events-none select-none">
                0{index + 1}
              </div>
              
              <div className="w-16 h-16 rounded-2xl bg-purple-600/20 text-purple-400 flex items-center justify-center mb-8 border border-purple-500/30 shadow-[0_0_20px_rgba(168,85,247,0.2)] group-hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] group-hover:scale-110 transition-all duration-500">
                <step.icon className="w-8 h-8" />
              </div>
              
              <h3 className="text-2xl font-bold text-white mb-4">{step.title}</h3>
              <p className="text-zinc-400 leading-relaxed text-lg">{step.desc}</p>
            </motion.div>
          ))}
          
        </div>
        
      </div>
    </div>
  );
}
