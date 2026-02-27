import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Image as ImageIcon, 
  Upload, 
  Plus, 
  Loader2, 
  ChevronRight, 
  Smartphone,
  Zap,
  LayoutGrid,
  Info
} from 'lucide-react';
import { generateImage } from './lib/gemini';

// --- Types ---
interface GalleryItem {
  id: number;
  type: 'image' | 'video';
  url: string;
  prompt: string;
  creator: string;
  created_at: string;
}

// --- Components ---

const Hero = ({ heroImageUrl, onGenerateHero }: { heroImageUrl: string | null, onGenerateHero: () => void }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      await onGenerateHero();
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="relative min-h-[80vh] flex flex-col items-center justify-center py-20 px-6 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-brand-yellow/20 blur-[100px] rounded-full" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-400/10 blur-[120px] rounded-full" />
      </div>

      <div className="max-w-4xl w-full text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-yellow/10 text-brand-dark font-semibold text-sm mb-6 border border-brand-yellow/20"
        >
          <Zap className="w-4 h-4 fill-brand-yellow" />
          Powered by Nano Banana
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-7xl font-bold font-display tracking-tight mb-8 leading-[1.1]"
        >
          The Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-dark to-slate-500">Creative AI</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed"
        >
          Experience the next generation of content creation. Generate stunning AI visuals and share your vision with the world.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-4"
        >
          <button 
            onClick={handleGenerate}
            disabled={isGenerating}
            className="btn-primary flex items-center gap-2"
          >
            {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Smartphone className="w-5 h-5" />}
            {heroImageUrl ? 'Regenerate Hero Visual' : 'Generate Hero Visual'}
          </button>
          <a href="#gallery" className="btn-secondary flex items-center gap-2">
            Explore Gallery
            <ChevronRight className="w-4 h-4" />
          </a>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4 }}
        className="w-full max-w-5xl aspect-video rounded-3xl overflow-hidden shadow-2xl border-4 border-white glass relative group"
      >
        {heroImageUrl ? (
          <img 
            src={heroImageUrl} 
            alt="Hero Visual"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center p-12 text-center">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mb-6">
              <ImageIcon className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-xl font-semibold text-slate-400 mb-2">No Visual Generated Yet</h3>
            <p className="text-slate-400 max-w-xs">Click the button above to create a cinematic hero visual using Gemini 3.1.</p>
          </div>
        )}
        
        {isGenerating && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center text-white p-6 text-center">
            <Loader2 className="w-12 h-12 animate-spin mb-4 text-brand-yellow" />
            <h3 className="text-2xl font-bold mb-2">Creating Magic...</h3>
            <p className="text-white/80 max-w-sm">Nano Banana is crafting your cinematic visual. This will just take a few seconds.</p>
          </div>
        )}
      </motion.div>
    </section>
  );
};

const ImageGenerator = ({ onImageCreated }: { onImageCreated: (item: GalleryItem) => void }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16'>('1:1');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const imageUrl = await generateImage(prompt, aspectRatio);
      const response = await fetch('/api/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'image',
          url: imageUrl,
          prompt,
          creator: 'You'
        })
      });
      const newItem = await response.json();
      onImageCreated({
        id: newItem.id,
        type: 'image',
        url: imageUrl,
        prompt,
        creator: 'You',
        created_at: new Date().toISOString()
      });
      setPrompt('');
    } catch (error) {
      console.error(error);
      alert('Failed to generate image');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="py-24 px-6 bg-brand-dark text-white overflow-hidden relative">
      {/* Decorative */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-yellow/5 skew-x-12 translate-x-1/2" />

      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-brand-yellow text-xs font-bold uppercase tracking-wider mb-6">
            <Sparkles className="w-3 h-3" />
            Image Studio
          </div>
          <h2 className="text-4xl md:text-5xl font-bold font-display mb-6">Bring your ideas to life instantly.</h2>
          <p className="text-slate-400 text-lg mb-8 leading-relaxed">
            Describe anything you can imagine. Nano Banana's advanced image generation model will create high-fidelity visuals in seconds.
          </p>
          
          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A futuristic smartphone floating in a neon-lit jungle..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-lg focus:outline-none focus:ring-2 focus:ring-brand-yellow/50 transition-all min-h-[150px] resize-none"
              />
              <div className="absolute bottom-4 right-4 text-xs text-slate-500">
                {prompt.length} characters
              </div>
            </div>

            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                {(['1:1', '16:9', '9:16'] as const).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspectRatio(ratio)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      aspectRatio === ratio ? 'bg-brand-yellow text-brand-dark' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
              
              <button 
                type="submit"
                disabled={!prompt.trim() || isGenerating}
                className="flex-1 btn-primary bg-brand-yellow text-brand-dark hover:bg-yellow-300 flex items-center justify-center gap-2"
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                Generate Image
              </button>
            </div>
          </form>
        </div>

        <div className="relative">
          <div className="aspect-square rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden group">
            <AnimatePresence mode="wait">
              {isGenerating ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-4"
                >
                  <div className="w-16 h-16 border-4 border-brand-yellow/20 border-t-brand-yellow rounded-full animate-spin" />
                  <p className="text-slate-400 font-mono text-sm uppercase tracking-widest">Synthesizing Pixels</p>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center p-12"
                >
                  <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ImageIcon className="w-10 h-10 text-slate-700" />
                  </div>
                  <p className="text-slate-500">Your creation will appear here</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Floating Accents */}
          <div className="absolute -top-6 -right-6 w-24 h-24 bg-brand-yellow/20 blur-2xl rounded-full" />
          <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-blue-500/20 blur-3xl rounded-full" />
        </div>
      </div>
    </section>
  );
};

const Gallery = ({ items, onUpload }: { items: GalleryItem[], onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <section id="gallery" className="py-24 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
        <div>
          <h2 className="text-4xl font-bold font-display mb-4">Community Showcase</h2>
          <p className="text-slate-500 max-w-xl">
            Explore a curated collection of masterpieces created by the Nano Banana community. Upload your own creations to join the gallery.
          </p>
        </div>
        
        <div className="flex gap-4">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={onUpload} 
            className="hidden" 
            accept="image/*,video/*"
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Upload Yours
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((item) => (
          <motion.div 
            key={item.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200"
          >
            {item.type === 'image' ? (
              <img 
                src={item.url} 
                alt={item.prompt} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
            ) : (
              <video 
                src={item.url} 
                className="w-full h-full object-cover"
                muted
                loop
                onMouseOver={(e) => e.currentTarget.play()}
                onMouseOut={(e) => e.currentTarget.pause()}
              />
            )}
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
              <p className="text-white text-sm line-clamp-2 mb-2 font-medium">"{item.prompt}"</p>
              <div className="flex items-center justify-between">
                <span className="text-white/60 text-xs">by {item.creator}</span>
                <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                  {item.type === 'image' ? <ImageIcon className="w-4 h-4 text-white" /> : <Zap className="w-4 h-4 text-white" />}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {items.length === 0 && (
        <div className="py-20 text-center border-2 border-dashed border-slate-200 rounded-3xl">
          <LayoutGrid className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-400">The gallery is empty. Be the first to create something!</p>
        </div>
      )}
    </section>
  );
};

// --- Main App ---

export default function App() {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [heroImage, setHeroImage] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      // Fetch gallery
      try {
        const res = await fetch('/api/gallery');
        const data = await res.json();
        setGalleryItems(data);
      } catch (e) {
        console.error("Failed to fetch gallery", e);
      }
      
      setIsInitialized(true);
    };
    init();
  }, []);

  const handleGenerateHero = async () => {
    try {
      const url = await generateImage("A cinematic, high-end visual for a revolutionary new smartphone. Sleek design, metallic finishes, floating in a minimalist architectural space with dramatic lighting. 8k resolution, professional color grading.", "16:9");
      setHeroImage(url);
      
      // Save to gallery too
      const res = await fetch('/api/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'image',
          url: url,
          prompt: "Cinematic Hero Visual",
          creator: "Nano Banana"
        })
      });
      const newItem = await res.json();
      setGalleryItems(prev => [{
        id: newItem.id,
        type: 'image',
        url: url,
        prompt: "Cinematic Hero Visual",
        creator: "Nano Banana",
        created_at: new Date().toISOString()
      }, ...prev]);

    } catch (error: any) {
      console.error(error);
      alert("Failed to generate hero visual. Please check your API key.");
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      const type = file.type.startsWith('video') ? 'video' : 'image';
      
      try {
        const res = await fetch('/api/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type,
            url: base64,
            prompt: "User Uploaded Content",
            creator: "Community Member"
          })
        });
        const newItem = await res.json();
        setGalleryItems(prev => [{
          id: newItem.id,
          type,
          url: base64,
          prompt: "User Uploaded Content",
          creator: "Community Member",
          created_at: new Date().toISOString()
        }, ...prev]);
      } catch (err) {
        console.error(err);
        alert("Upload failed");
      }
    };
    reader.readAsDataURL(file);
  };

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-brand-dark" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <nav className="fixed top-0 left-0 w-full z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between glass rounded-2xl px-6 py-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-yellow rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-brand-dark fill-brand-dark" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">NanoBanana</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#" className="hover:text-brand-dark transition-colors">Home</a>
            <a href="#gallery" className="hover:text-brand-dark transition-colors">Gallery</a>
            <a href="https://ai.google.dev" target="_blank" className="flex items-center gap-1 hover:text-brand-dark transition-colors">
              Docs <Info className="w-3 h-3" />
            </a>
          </div>
          <button 
            onClick={() => document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' })}
            className="btn-primary py-2 text-sm"
          >
            Get Started
          </button>
        </div>
      </nav>

      <main>
        <Hero heroImageUrl={heroImage} onGenerateHero={handleGenerateHero} />
        <ImageGenerator onImageCreated={(item) => setGalleryItems(prev => [item, ...prev])} />
        <Gallery items={galleryItems} onUpload={handleUpload} />
      </main>

      <footer className="bg-slate-50 border-t border-slate-200 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-slate-400" />
            <span className="font-display font-bold text-slate-400">NanoBanana Studio</span>
          </div>
          <p className="text-slate-400 text-sm">
            © {new Date().getFullYear()} Built with Google Gemini 3 series models.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-slate-400 hover:text-slate-600 transition-colors"><Smartphone className="w-5 h-5" /></a>
            <a href="#" className="text-slate-400 hover:text-slate-600 transition-colors"><ImageIcon className="w-5 h-5" /></a>
            <a href="#" className="text-slate-400 hover:text-slate-600 transition-colors"><Zap className="w-5 h-5" /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
