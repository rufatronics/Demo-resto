/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Float, Stars, useTexture, Points, PointMaterial } from '@react-three/drei';
import { useRef, useState, useMemo, Suspense, useEffect } from 'react';
import * as THREE from 'three';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'motion/react';
import { 
  UtensilsCrossed, 
  Truck, 
  Store, 
  MessageSquare, 
  ChevronRight, 
  Star,
  MapPin,
  Clock,
  Instagram,
  Facebook,
  X,
  Plus,
  Flame,
  ChefHat,
  Check,
  TrendingUp,
  PieChart as PieChartIcon
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- 3D COMPONENTS ---

function Utensil({ type, position, rotation, scale = 1 }: { type: 'fork' | 'spoon', position: [number, number, number], rotation: [number, number, number], scale?: number }) {
  const ref = useRef<THREE.Group>(null);
  
  // Optimize: Shared materials and geometries
  const handleGeo = useMemo(() => new THREE.CylinderGeometry(0.045, 0.02, 1.4, 12), []);
  const prongGeo = useMemo(() => new THREE.BoxGeometry(0.012, 0.4, 0.02), []);
  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#D4AF37",
    metalness: 1,
    roughness: 0.2,
  }), []);

  useFrame((state) => {
    if (ref.current) {
      const time = state.clock.elapsedTime;
      ref.current.position.y = position[1] + Math.sin(time * 1.5 + position[0]) * 0.1;
      ref.current.rotation.z = rotation[2] + Math.sin(time * 0.8) * 0.06;
    }
  });

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      <mesh castShadow geometry={handleGeo} material={material} />
      <mesh position={[0, 0.8, 0]} castShadow material={material}>
        {type === 'spoon' ? (
          <sphereGeometry args={[0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI / 1.6]} />
        ) : (
          <boxGeometry args={[0.2, 0.45, 0.04]} />
        )}
      </mesh>
      {type === 'fork' && (
        <group position={[0, 1.15, 0]}>
          {[-0.07, -0.023, 0.023, 0.07].map((x, i) => (
            <mesh key={i} position={[x, -0.15, 0]} geometry={prongGeo} material={material} />
          ))}
        </group>
      )}
    </group>
  );
}

function PlatingHero() {
  const meshRef = useRef<THREE.Group>(null);
  const plateGeo = useMemo(() => new THREE.CylinderGeometry(1.8, 1.4, 0.15, 32), []);
  const rimGeo = useMemo(() => new THREE.TorusGeometry(1.6, 0.015, 8, 32), []);
  const plateMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#D4AF37",
    metalness: 1,
    roughness: 0.2,
    emissive: "#1a1300",
    emissiveIntensity: 0.1,
  }), []);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.12;
      meshRef.current.position.y = -0.3 + Math.sin(state.clock.elapsedTime * 0.4) * 0.15;
    }
  });

  return (
    <group ref={meshRef}>
      <Float speed={1} rotationIntensity={0.2} floatIntensity={0.4}>
        <group position={[0, -0.8, 0]} scale={0.7}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow geometry={plateGeo} material={plateMat} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} geometry={rimGeo}>
            <meshStandardMaterial color="#B8860B" metalness={1} roughness={0.1} />
          </mesh>
        </group>
        <Utensil type="fork" position={[-1.6, 0, 0]} rotation={[0, 0, 0]} scale={0.6} />
        <Utensil type="spoon" position={[1.6, 0, 0]} rotation={[0, 0, 0]} scale={0.6} />
      </Float>
    </group>
  );
}

// --- UI COMPONENTS ---

const Navbar = () => (
  <nav className="fixed top-0 left-0 w-full z-50 px-6 py-4 flex justify-between items-center bg-luxury-cream/80 backdrop-blur-md border-b gold-border/20">
    <div className="flex items-center gap-2">
      <div className="w-10 h-10 bg-luxury-gold flex items-center justify-center rounded-full">
        <UtensilsCrossed size={20} className="text-luxury-cream" />
      </div>
      <span className="font-serif font-bold text-xl tracking-tight text-shimmer">AGA GLOBAL TECH</span>
    </div>
    <div className="hidden md:flex gap-8 text-sm font-semibold tracking-wider uppercase">
      <a href="#menu" className="hover:text-luxury-gold transition-colors">Menu</a>
      <a href="#experience" className="hover:text-luxury-gold transition-colors">Experience</a>
      <a href="#contact" className="hover:text-luxury-gold transition-colors">Contact</a>
    </div>
    <motion.a 
      href="https://wa.me/+2348105552348"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="bg-luxury-gold text-white px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg shadow-luxury-gold/20 flex items-center gap-2"
    >
      Order Now
    </motion.a>
  </nav>
);

const Hero = () => {
  return (
    <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden pt-20">
      <div className="absolute inset-0 z-0">
        <Canvas shadows gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} dpr={[1, 2]}>
          <Suspense fallback={null}>
            <PerspectiveCamera makeDefault position={[0, 1, 10]} />
            <color attach="background" args={['#faf7ed']} />
            <fog attach="fog" args={['#faf7ed', 8, 20]} />
            
            <ambientLight intensity={0.8} />
            <spotLight 
              position={[10, 10, 10]} 
              angle={0.2} 
              penumbra={1} 
              intensity={2.5} 
              castShadow 
            />
            <pointLight position={[-5, 5, 5]} intensity={1} color="#D4AF37" />
            <pointLight position={[5, 10, -5]} intensity={0.8} color="#ffffff" />
            <directionalLight position={[0, 5, 5]} intensity={0.5} />
            
            <group position={[0, -1, 0]}>
              <PlatingHero />
            </group>
            
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4, 0]} receiveShadow>
              <planeGeometry args={[30, 30]} />
              <shadowMaterial opacity={0.15} />
            </mesh>
            
            <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2} minPolarAngle={Math.PI / 4} />
          </Suspense>
        </Canvas>
      </div>

      <div className="relative z-10 text-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 100, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-4 px-4"
        >
          <motion.h2 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, letterSpacing: "0.2em" }}
            transition={{ delay: 0.5, duration: 1 }}
            className="font-serif italic text-2xl md:text-3xl text-luxury-gold-dark"
          >
            The Ultimate Reveal
          </motion.h2>
          <h1 className="font-serif text-5xl md:text-9xl font-bold tracking-tighter text-luxury-ink leading-[0.85]">
            <span className="block overflow-hidden">
              <motion.span
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="block"
              >
                AGA GLOBAL
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="block text-shimmer"
              >
                TECH DEMO RESTO
              </motion.span>
            </span>
          </h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ delay: 1, duration: 1 }}
            className="font-sans text-xs md:text-base tracking-[0.5em] uppercase"
          >
            Kano's Premier Luxury Grill Experience
          </motion.p>
        </motion.div>
      </div>

      <motion.div 
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 opacity-40"
      >
        <span className="text-[10px] uppercase tracking-widest">Scroll to explore</span>
        <div className="w-[1px] h-12 bg-luxury-gold" />
      </motion.div>
    </section>
  );
};

const DishCustomizer = ({ dish, onClose }: { dish: any, onClose: () => void }) => {
  const [meat, setMeat] = useState('Chicken');
  const [spice, setSpice] = useState(2);
  const [extras, setExtras] = useState<string[]>([]);
  const [instructions, setInstructions] = useState('');

  const toggleExtra = (item: string) => {
    setExtras(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  const spiceLevels = [
    { label: 'Mild', color: 'bg-green-500' },
    { label: 'Medium', color: 'bg-yellow-500' },
    { label: 'Spicy', color: 'bg-orange-600' },
    { label: 'Kano Heat', color: 'bg-red-700' }
  ];
  
  const handleOrder = () => {
    const text = `Hi! I'd like to order: ${dish.title}
Protein: ${meat}
Spice Level: ${spiceLevels[spice].label}
Extras: ${extras.join(', ') || 'None'}
Note: ${instructions || 'No special instructions'}`;
    
    window.open(`https://wa.me/+2348105552348?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-luxury-ink/60 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-[2.5rem] w-full max-w-3xl max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl gold-border"
      >
        <div className="relative h-72 overflow-hidden bg-luxury-cream">
          <img 
            src={dish.image} 
            className="w-full h-full object-cover" 
            alt={dish.title} 
            decoding="async"
            loading="eager"
          />
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }} 
            className="absolute top-6 right-6 z-50 p-3 bg-black/40 backdrop-blur-xl rounded-full text-white hover:bg-black/60 transition-all border border-white/20 active:scale-95 pointer-events-auto"
          >
            <X size={24} />
          </button>
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
          <div className="absolute bottom-6 left-10">
             <div className="flex items-center gap-2 mb-2">
                <div className="px-3 py-1 bg-luxury-gold text-white text-[10px] uppercase font-bold tracking-widest rounded-full">Chef's Signature</div>
                <div className="px-3 py-1 bg-white/80 backdrop-blur-md text-luxury-ink text-[10px] uppercase font-bold tracking-widest rounded-full border border-luxury-gold/20">Premium Selection</div>
             </div>
             <h3 className="font-serif text-5xl font-bold">{dish.title}</h3>
          </div>
        </div>
        
        <div className="p-10 space-y-10">
          <div className="grid md:grid-cols-2 gap-12">
            {/* Protein Selection */}
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold uppercase tracking-widest text-luxury-gold flex items-center gap-2">
                  <ChefHat size={14} /> Protein Base
                </h4>
                <span className="text-[10px] font-bold opacity-40 uppercase">Required</span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { name: 'Chicken', img: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&q=80&w=350' },
                  { name: 'Beef', img: 'https://images.unsplash.com/photo-1558034859-045a85b5e9e1?auto=format&fit=crop&q=80&w=350' },
                  { name: 'Mixed', img: 'https://images.unsplash.com/photo-1514326640560-7d063ef2aed5?auto=format&fit=crop&q=80&w=350' }
                ].map((m) => (
                  <button
                    key={m.name}
                    onClick={() => setMeat(m.name)}
                    className={cn(
                      "group relative p-1 rounded-3xl transition-all duration-300 border-2 overflow-hidden",
                      meat === m.name ? "border-luxury-gold shadow-lg ring-4 ring-luxury-gold/10" : "border-transparent opacity-80 hover:opacity-100"
                    )}
                  >
                    <div className="aspect-[3/4] relative overflow-hidden rounded-2xl bg-luxury-cream">
                      <img 
                        src={m.img} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                        alt={m.name} 
                        decoding="async"
                        loading="lazy"
                      />
                      <div className={cn(
                        "absolute inset-0 transition-opacity",
                        meat === m.name ? "bg-luxury-gold/20" : "bg-black/20"
                      )} />
                      <div className="absolute inset-0 flex items-end justify-center p-4">
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors",
                          meat === m.name ? "bg-luxury-gold text-white" : "bg-white/80 text-luxury-ink"
                        )}>
                          {m.name}
                        </span>
                      </div>
                      {meat === m.name && (
                        <motion.div layoutId="check" className="absolute top-2 right-2 bg-luxury-gold text-white p-1 rounded-full">
                          <Check size={12} strokeWidth={4} />
                        </motion.div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Spice Level Section */}
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold uppercase tracking-widest text-luxury-gold flex items-center gap-2">
                  <Flame size={14} /> Heat Intensty
                </h4>
                <span className={cn("text-[10px] font-bold uppercase p-1 rounded", spiceLevels[spice].color.replace('bg-', 'text-'))}>
                  {spiceLevels[spice].label}
                </span>
              </div>
              <div className="relative pt-2">
                <input 
                  type="range" min="0" max="3" step="1" 
                  value={spice} onChange={(e) => setSpice(parseInt(e.target.value))}
                  className="w-full accent-luxury-gold h-1 bg-luxury-gold/10 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between mt-4">
                  {spiceLevels.map((s, i) => (
                    <div key={i} className={cn("w-2 h-2 rounded-full", spice >= i ? "bg-luxury-gold" : "bg-luxury-gold/20")} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Luxury Extras - Checkbox Style */}
          <div className="space-y-6">
            <h4 className="text-xs font-bold uppercase tracking-widest text-luxury-gold">Gourmet Enhancements</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { name: 'Extra Sauce', img: 'https://images.unsplash.com/photo-1559183030-914b98cf960e?auto=format&fit=crop&q=60&w=200' },
                { name: 'Double Cheese', img: 'https://images.unsplash.com/photo-1452195100486-9cc805987862?auto=format&fit=crop&q=60&w=200' },
                { name: 'Grilled Onions', img: 'https://images.unsplash.com/photo-1541014741259-df529411b96a?auto=format&fit=crop&q=60&w=200' },
                { name: 'Truffle Mayo', img: 'https://images.unsplash.com/photo-1635384013444-24647384a601?auto=format&fit=crop&q=60&w=200' },
                { name: 'Pita Extra', img: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=60&w=200' },
                { name: 'Hot Oil', img: 'https://images.unsplash.com/photo-1596464522927-995204780cd4?auto=format&fit=crop&q=60&w=200' }
              ].map((item) => (
                <motion.button
                  key={item.name}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleExtra(item.name)}
                  className={cn(
                    "group relative flex items-center gap-4 p-3 rounded-2xl text-xs font-bold border transition-all h-20 overflow-hidden",
                    extras.includes(item.name) 
                      ? "bg-luxury-gold/5 border-luxury-gold text-luxury-gold shadow-inner" 
                      : "bg-white border-luxury-gold/10 hover:border-luxury-gold/30"
                  )}
                >
                  <div className="w-14 h-14 rounded-xl overflow-hidden shadow-sm flex-shrink-0 bg-luxury-cream">
                    <img 
                      src={item.img} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform" 
                      decoding="async"
                      loading="lazy"
                      alt={item.name}
                    />
                  </div>
                  <span className="flex-1 text-left leading-tight">{item.name}</span>
                  <div className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center transition-all",
                    extras.includes(item.name) ? "bg-luxury-gold text-white rotate-45" : "bg-luxury-gold/10 text-luxury-gold"
                  )}>
                    <Plus size={14} strokeWidth={3} />
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Special Instructions */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-luxury-gold">Special Requests</h4>
            <textarea
              placeholder="Any allergies or specific preferences?"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full p-6 bg-luxury-cream/20 border-luxury-gold/10 rounded-2xl text-sm focus:outline-none focus:border-luxury-gold/40 transition-all min-h-[120px] placeholder:opacity-30"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
               onClick={onClose}
               className="px-8 py-5 border gold-border/20 rounded-2xl font-bold uppercase tracking-widest hover:bg-luxury-cream transition-colors"
            >
               Cancel
            </button>
            <motion.button
              whileHover={{ scale: 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleOrder}
              className="flex-1 py-5 bg-luxury-gold text-white rounded-2xl font-bold uppercase tracking-[0.2em] shadow-xl shadow-luxury-gold/30 flex items-center justify-center gap-3"
            >
              Order Luxury Palette <ChevronRight size={18} />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const MenuCard = ({ title, items, image, index, onCustomize }: { title: string, items: string[], image: string, index: number, onCustomize: () => void }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1, duration: 0.6 }}
    whileHover={{ y: -5 }}
    className="group relative bg-white border gold-border/30 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500"
  >
    <div className="aspect-[4/5] overflow-hidden bg-luxury-cream">
      <img 
        src={image} 
        alt={title} 
        className="w-full h-full object-cover transition-all duration-700" 
        decoding="async"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-luxury-cream via-transparent to-transparent opacity-30" />
    </div>
    <div className="p-8 relative">
      <div className="absolute -top-12 left-8 bg-white p-3 rounded-full gold-border shadow-lg group-hover:scale-110 transition-transform">
        <UtensilsCrossed size={20} className="text-luxury-gold" />
      </div>
      <h3 className="font-serif text-2xl font-bold mb-4">{title}</h3>
      <ul className="space-y-2">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-center gap-3 text-sm opacity-70 group/item">
            <div className="w-1 h-1 bg-luxury-gold rounded-full group-hover/item:scale-150 transition-transform" />
            {item}
          </li>
        ))}
      </ul>
      <button 
        onClick={onCustomize}
        className="mt-8 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-luxury-gold hover:text-luxury-gold-dark transition-colors"
      >
        Personalize Dish <ChevronRight size={14} />
      </button>
    </div>
  </motion.div>
);

const MenuSection = () => {
  const [selectedDish, setSelectedDish] = useState<any>(null);

  const menuCategories = [
    {
      id: "sh1",
      title: "Signature Shawarma",
      items: ["Spicy Chicken Special", "Truffle Beef Wrap", "The Kano Mixed Platter", "Double Crust Jumbo", "Honey Glazed Chicken", "Pomegranate Beef Fusion"],
      image: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&q=80&w=800",
    },
    {
      id: "gr1",
      title: "Grilled Perfection",
      items: ["Prime Beef Suya", "Grilled Croaker Fish", "Premium Lamb Kebabs", "Chicken Tikka Platter"],
      image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=800",
    },
    {
      id: "ex1",
      title: "Local Excellence",
      items: ["Luxury Masa & Sauce", "Gourmet Kilishi Salad", "Traditional Ginger Infusion", "Royal Zobo Blend"],
      image: "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?auto=format&fit=crop&q=80&w=800",
    },
    {
      id: "sd1",
      title: "Gourmet Sides",
      items: ["Truffle Loaded Fries", "Creamy Garlic Hummus", "Spiced Pita Crisps", "Mediterranean Salad"],
      image: "https://images.unsplash.com/photo-1623238913973-21e45cced554?auto=format&fit=crop&q=80&w=800",
    },
    {
      id: "mt1",
      title: "Royal Mocktails",
      items: ["Gold Leaf Mojito", "Kano Sunrise", "Cucumber Mint Cooler", "Hibiscus Sensation"],
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=800",
    },
    {
      id: "pt1",
      title: "Premium Platters",
      items: ["The AGA Feast", "Family Grill Box", "Seafood Extravaganza", "VIP Tasting Menu"],
      image: "https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&q=80&w=820",
    }
  ];

  return (
    <section id="menu" className="py-32 px-6 max-w-7xl mx-auto">
      <AnimatePresence>
        {selectedDish && (
          <DishCustomizer dish={selectedDish} onClose={() => setSelectedDish(null)} />
        )}
      </AnimatePresence>

      <div className="mb-20 text-center">
        <motion.span 
          initial={{ opacity: 0, letterSpacing: "0.1em" }}
          whileInView={{ opacity: 1, letterSpacing: "0.4em" }}
          transition={{ duration: 1 }}
          className="text-luxury-gold font-bold uppercase text-xs"
        >
          Curated For Excellence
        </motion.span>
        <motion.h2 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="font-serif text-5xl md:text-7xl font-bold mt-4"
        >
          The Menu Showcase
        </motion.h2>
      </div>
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.8 }}
        className="grid md:grid-cols-3 gap-12"
      >
        {menuCategories.map((cat, idx) => (
          <MenuCard 
            key={idx} 
            {...cat} 
            index={idx} 
            onCustomize={() => setSelectedDish(cat)}
          />
        ))}
      </motion.div>
    </section>
  );
};

const PopularDishesSection = () => {
  const data = [
    { name: 'Signature Shawarma', value: 45, color: '#D4AF37' },
    { name: 'Prime Beef Suya', value: 25, color: '#B8860B' },
    { name: 'Luxury Masa', value: 15, color: '#1A1A1A' },
    { name: 'Royal Mocktails', value: 10, color: '#8B735B' },
    { name: 'Others', value: 5, color: '#C0C0C0' },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 gold-border rounded-xl shadow-xl">
          <p className="font-serif font-bold text-luxury-ink">{payload[0].name}</p>
          <p className="text-xs font-bold text-luxury-gold uppercase tracking-widest">{payload[0].value}% of Orders</p>
        </div>
      );
    }
    return null;
  };

  return (
    <section className="py-32 px-6 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-20">
        <div className="w-full md:w-1/2 space-y-8">
          <div>
            <motion.span 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 0.6 }}
              className="text-luxury-gold font-bold uppercase text-xs tracking-[0.4em]"
            >
              Sales Insights
            </motion.span>
            <h2 className="font-serif text-5xl md:text-7xl font-bold mt-4 leading-tight">
              Most <span className="text-shimmer italic">Coveted</span> Selections
            </h2>
          </div>
          <p className="text-lg opacity-80 leading-relaxed font-light">
            Our data-driven approach to culinary excellence ensures we always serve what our guests love most. The Signature Shawarma continues to reign as the ultimate house favorite.
          </p>
          <div className="space-y-4">
            {data.map((item, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex items-center gap-4"
              >
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="flex-1 font-semibold">{item.name}</span>
                <span className="font-serif font-bold text-luxury-gold">{item.value}%</span>
              </motion.div>
            ))}
          </div>
          <div className="pt-8">
             <div className="inline-flex items-center gap-4 p-4 bg-luxury-cream rounded-2xl border gold-border/10">
                <div className="w-12 h-12 bg-luxury-gold/10 rounded-xl flex items-center justify-center">
                   <TrendingUp className="text-luxury-gold" />
                </div>
                <div>
                   <div className="text-[10px] font-bold uppercase tracking-widest opacity-50">Trending Now</div>
                   <div className="font-bold">24% Increase in Suya Orders</div>
                </div>
             </div>
          </div>
        </div>

        <div className="w-full md:w-1/2 h-[500px] relative">
          <div className="absolute inset-0 bg-luxury-gold/5 blur-[80px] rounded-full" />
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={120}
                outerRadius={160}
                paddingAngle={8}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                content={({ payload }) => (
                  <div className="flex justify-center gap-6 pt-10">
                    {payload?.map((entry: any, index: number) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">{entry.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
             <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center p-4 gold-border mb-4 mx-auto shadow-xl">
                <PieChartIcon className="text-luxury-gold" />
             </div>
             <div className="font-serif text-3xl font-bold">100%</div>
             <div className="text-[10px] uppercase font-bold tracking-widest opacity-40">Luxury Quality</div>
          </div>
        </div>
      </div>
    </section>
  );
};

const ParallaxStory = () => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 100]);

  return (
    <section ref={containerRef} className="py-32 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-20 items-center px-6">
        <motion.div style={{ y: y1 }} className="space-y-8">
          <div className="w-20 h-[1px] bg-luxury-gold" />
          <h2 className="font-serif text-6xl md:text-7xl font-bold leading-tight">
            Bringing <span className="text-shimmer italic">World-Class</span> Taste to Kano
          </h2>
          <p className="text-lg opacity-80 leading-relaxed font-light">
            Founded on the principles of luxury and culinary innovation, AGA Global Tech Demo Resto represents the pinnacle of modern dining in Northern Nigeria. We combine traditional spices with contemporary techniques.
          </p>
          <div className="flex gap-12 pt-8">
            <div className="text-center">
              <span className="block font-serif text-4xl font-bold text-luxury-gold">10k+</span>
              <span className="text-[10px] uppercase tracking-widest opacity-60">Happy Clients</span>
            </div>
            <div className="text-center">
              <span className="block font-serif text-4xl font-bold text-luxury-gold">15</span>
              <span className="text-[10px] uppercase tracking-widest opacity-60">Chef Specialists</span>
            </div>
          </div>
        </motion.div>
        
        <motion.div style={{ y: y2 }} className="relative">
          <div className="aspect-[4/5] rounded-[40px] overflow-hidden gold-border p-2">
            <img 
              src="https://images.unsplash.com/photo-1551028150-64b9f398f678?auto=format&fit=crop&q=80&w=800" 
              className="w-full h-full object-cover rounded-[32px]"
              alt="Luxury Grill"
            />
          </div>
          <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-luxury-cream border gold-border rounded-full flex items-center justify-center p-8 text-center">
            <span className="font-serif italic text-lg leading-tight">Heritage meets Luxury</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Experience = () => {
  const features = [
    {
      icon: Store,
      title: "Dine-in",
      desc: "Premium ambiance for the discerning guest",
    },
    {
      icon: Truck,
      title: "Delivery",
      desc: "Kano's fastest luxury food dispatch",
    },
    {
      icon: UtensilsCrossed,
      title: "Takeaway",
      desc: "Elegantly packaged for your convenience",
    }
  ];

  return (
    <section id="experience" className="py-32 px-6 bg-luxury-cream overflow-hidden">
      <div className="max-w-7xl mx-auto text-center mb-20">
        <motion.h2 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="font-serif text-5xl md:text-7xl font-bold mb-16"
        >
          The Experience
        </motion.h2>
        <motion.div 
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.15
              }
            }
          }}
          className="grid md:grid-cols-3 gap-12"
        >
          {features.map((f, idx) => (
            <motion.div
              key={idx}
              variants={{
                hidden: { opacity: 0, y: 40 },
                show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
              }}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
              className="p-12 bg-white rounded-3xl border gold-border/20 shadow-sm hover:gold-glow transition-all"
            >
              <div className="w-16 h-16 bg-luxury-gold/10 flex items-center justify-center rounded-2xl mb-8 mx-auto">
                <f.icon className="text-luxury-gold animate-pulse" size={32} />
              </div>
              <h3 className="font-serif text-2xl font-bold mb-4">{f.title}</h3>
              <p className="text-sm opacity-60 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

const WhatsAppCTA = () => (
  <section className="py-32 px-6 bg-white border-t gold-border/10">
    <div className="max-w-4xl mx-auto text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        className="space-y-12"
      >
        <span className="inline-block p-4 bg-luxury-gold/10 rounded-full">
          <MessageSquare size={40} className="text-luxury-gold" />
        </span>
        <h2 className="font-serif text-6xl md:text-8xl font-bold">Ready to Feast?</h2>
        <p className="text-xl font-light opacity-80">
          Experience the finest grill in Kano. Order now via WhatsApp for personalized service.
        </p>
        <div className="flex flex-col md:flex-row items-center justify-center gap-6">
          <motion.a
            href="https://wa.me/+2348105552348?text=Hi!%20I'd%20like%20to%20place%20an%20order%20for%20a%20luxury%20shawarma"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center gap-4 bg-luxury-gold text-white px-12 py-6 rounded-full text-lg font-bold tracking-widest uppercase shadow-2xl shadow-luxury-gold/40 w-full md:w-auto text-center justify-center"
          >
            Order Now <ChevronRight />
          </motion.a>
          <motion.a
            href="https://wa.me/+2348105552348?text=Hi!%20I%20want%20to%20build%20a%20premium%20website%20like%20this%20for%20my%20business"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center gap-4 bg-luxury-ink text-white px-12 py-6 rounded-full text-lg font-bold tracking-widest uppercase shadow-2xl shadow-luxury-ink/40 w-full md:w-auto text-center justify-center"
          >
            Build Your Own Site <ChevronRight />
          </motion.a>
        </div>
        <div className="pt-20">
          <p className="text-xs font-bold uppercase tracking-[0.5em] text-luxury-gold">Crafted by AGA Global Tech</p>
          <p className="text-[10px] uppercase tracking-[0.2em] opacity-40 mt-2">Premium Digital Solutions For Luxury Brands</p>
        </div>
      </motion.div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="py-20 px-6 border-t gold-border/5 bg-luxury-cream">
    <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
      <div className="space-y-6">
        <span className="font-serif font-bold text-2xl tracking-tight text-shimmer">AGA GLOBAL</span>
        <p className="text-xs opacity-60 leading-relaxed uppercase tracking-widest">
          Defining luxury dining in Kano since 2024.
        </p>
      </div>
      <div className="space-y-6">
        <h4 className="text-xs font-bold uppercase tracking-widest text-luxury-gold">Location</h4>
        <div className="flex items-start gap-4 opacity-70">
          <MapPin size={18} />
          <p className="text-sm">GRA Extension, Kano State, Nigeria</p>
        </div>
      </div>
      <div className="space-y-6">
        <h4 className="text-xs font-bold uppercase tracking-widest text-luxury-gold">Hours</h4>
        <div className="flex items-start gap-4 opacity-70">
          <Clock size={18} />
          <div>
            <p className="text-sm">Mon - Sat: 11:00 AM - 11:00 PM</p>
            <p className="text-sm">Sun: 01:00 PM - 10:00 PM</p>
          </div>
        </div>
      </div>
      <div className="space-y-6">
        <h4 className="text-xs font-bold uppercase tracking-widest text-luxury-gold">Follow Us</h4>
        <div className="flex gap-6">
          <a href="#" className="opacity-60 hover:text-luxury-gold transition-colors"><Instagram size={20} /></a>
          <a href="#" className="opacity-60 hover:text-luxury-gold transition-colors"><Facebook size={20} /></a>
        </div>
      </div>
    </div>
    <div className="max-w-7xl mx-auto pt-20 border-t gold-border/5 mt-20 flex flex-col md:flex-row justify-between items-center gap-6">
      <p className="text-[10px] opacity-30 uppercase tracking-widest">© 2024 AGA Global Tech. All Rights Reserved.</p>
      <div className="flex items-center gap-4 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full border border-luxury-gold/10">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-luxury-gold animate-pulse">Demo Version</span>
        <div className="w-[1px] h-4 bg-luxury-gold/20" />
        <p className="text-[9px] uppercase tracking-widest opacity-50">Powered by AGA Global Technologies</p>
      </div>
    </div>
  </footer>
);

const ShawarmaBuilder = () => {
  const [step, setStep] = useState(1);
  const [selections, setSelections] = useState({
    base: 'Classic Wrap',
    protein: 'Grilled Chicken',
    toppings: [] as string[],
    sauce: 'Garlic Mayo'
  });

  const options = {
    bases: ['Classic Wrap', 'Whole Wheat', 'Lettuce Wrap'],
    proteins: ['Grilled Chicken', 'Shredded Beef', 'Falafel', 'Mixed'],
    toppings: ['Parsley', 'Onions', 'Pickles', 'Tomatoes', 'Fries', 'Extra Cheese'],
    sauces: ['Garlic Mayo', 'Tahini', 'Spicy Harissa', 'Pomegranate Syrup']
  };

  const nextStep = () => setStep(s => Math.min(s + 1, 4));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  return (
    <section className="py-32 px-6 bg-luxury-ink text-white overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-20">
        <div className="w-full md:w-1/2 space-y-12">
          <div>
            <motion.span 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 0.6 }}
              className="text-luxury-gold font-bold uppercase text-xs tracking-[0.4em]"
            >
              Interactive Experience
            </motion.span>
            <h2 className="font-serif text-5xl md:text-7xl font-bold mt-4 leading-tight">
              Build Your <span className="text-shimmer italic">Masterpiece</span>
            </h2>
          </div>

          <div className="space-y-8">
            <div className="flex gap-4">
              {[1, 2, 3, 4].map(s => (
                <div 
                  key={s} 
                  className={cn(
                    "h-1 flex-1 rounded-full transition-all duration-500",
                    s <= step ? "bg-luxury-gold" : "bg-white/10"
                  )} 
                />
              ))}
            </div>

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div 
                  key="step1" 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h3 className="text-2xl font-serif">1. Choose Your Base</h3>
                  <div className="flex flex-wrap gap-4">
                    {options.bases.map(b => (
                      <button 
                        key={b} 
                        onClick={() => setSelections(p => ({ ...p, base: b }))}
                        className={cn(
                          "px-8 py-4 rounded-xl border-2 transition-all",
                          selections.base === b ? "border-luxury-gold bg-luxury-gold/10" : "border-white/10 hover:border-white/30"
                        )}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div 
                  key="step2" 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h3 className="text-2xl font-serif">2. Select Your Protein</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {options.proteins.map(p => (
                      <button 
                        key={p} 
                        onClick={() => setSelections(pr => ({ ...pr, protein: p }))}
                        className={cn(
                          "px-8 py-6 rounded-2xl border-2 text-left transition-all",
                          selections.protein === p ? "border-luxury-gold bg-luxury-gold/10" : "border-white/10 hover:border-white/30"
                        )}
                      >
                        <div className="font-bold">{p}</div>
                        <div className="text-xs opacity-50">Premium Grade</div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div 
                  key="step3" 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h3 className="text-2xl font-serif">3. Add Fresh Toppings</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {options.toppings.map(t => (
                      <button 
                        key={t} 
                        onClick={() => setSelections(p => ({
                          ...p,
                          toppings: p.toppings.includes(t) ? p.toppings.filter(i => i !== t) : [...p.toppings, t]
                        }))}
                        className={cn(
                          "px-4 py-4 rounded-xl border-2 transition-all text-sm",
                          selections.toppings.includes(t) ? "border-luxury-gold bg-luxury-gold font-bold" : "border-white/10"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div 
                  key="step4" 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h3 className="text-2xl font-serif">4. Seal with Sauce</h3>
                  <div className="flex flex-col gap-3">
                    {options.sauces.map(s => (
                      <button 
                        key={s} 
                        onClick={() => setSelections(p => ({ ...p, sauce: s }))}
                        className={cn(
                          "px-8 py-4 rounded-xl border-2 text-left flex justify-between items-center",
                          selections.sauce === s ? "border-luxury-gold bg-luxury-gold/10" : "border-white/10"
                        )}
                      >
                        {s}
                        {selections.sauce === s && <Check size={20} className="text-luxury-gold" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex gap-4 pt-10">
              {step > 1 && (
                <button onClick={prevStep} className="px-8 py-4 rounded-xl border border-white/20 hover:bg-white/5 transition-colors">
                  Back
                </button>
              )}
              {step < 4 ? (
                <button onClick={nextStep} className="flex-1 px-8 py-4 rounded-xl bg-luxury-gold text-luxury-ink font-bold hover:scale-[1.02] transition-transform">
                  Continue To {step === 1 ? 'Protein' : step === 2 ? 'Toppings' : 'Sauce'}
                </button>
              ) : (
                <button className="flex-1 px-8 py-4 rounded-xl bg-luxury-gold text-luxury-ink font-bold hover:scale-[1.02] transition-transform">
                  Complete My Masterpiece
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="w-full md:w-1/2 relative">
          <div className="absolute inset-0 bg-luxury-gold/20 blur-[100px] rounded-full" />
          <motion.div 
            animate={{ y: [0, -20, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="relative bg-white/5 border border-white/10 p-12 rounded-[3rem] backdrop-blur-xl"
          >
            <div className="w-full aspect-square bg-gradient-to-br from-white/10 to-transparent rounded-full flex items-center justify-center p-12">
               <div className="text-center space-y-4">
                 <div className="text-6xl mb-4">🌯</div>
                 <div className="font-serif text-3xl font-bold italic text-luxury-gold">
                   {selections.protein}
                 </div>
                 <div className="text-sm opacity-60 uppercase tracking-widest">
                   {selections.base} • {selections.sauce}
                 </div>
                 <div className="flex flex-wrap justify-center gap-2 pt-4">
                   {selections.toppings.map(t => (
                     <span key={t} className="px-3 py-1 bg-white/10 rounded-full text-[10px] tracking-widest uppercase">
                       {t}
                     </span>
                   ))}
                 </div>
               </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default function App() {
  return (
    <div className="min-h-screen overflow-x-hidden selection:bg-luxury-gold selection:text-white">
      <Navbar />
      <Hero />
      <MenuSection />
      <PopularDishesSection />
      <ShawarmaBuilder />
      <ParallaxStory />
      <Experience />
      <WhatsAppCTA />
      <Footer />
    </div>
  );
}
