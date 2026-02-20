import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const fragrances = [
    {
        id: 1,
        name: 'Lemon Fresh',
        price: '₹2,499',
        image: '/images/lemon-fresh.jpg',
        video: '/videos/lemon-fresh.mp4',
        featured: true
    },
    {
        id: 2,
        name: 'Smokey',
        price: '₹2,899',
        image: '/images/smokey.jpg',
        video: '/videos/smokey.mp4'
    },
    {
        id: 3,
        name: 'Rose Garden',
        price: '₹3,199',
        image: '/images/rose-garden.jpg',
        video: '/videos/rose-garden.mp4'
    },
    {
        id: 4,
        name: 'Ocean Breeze',
        price: '₹2,699',
        image: '/images/ocean-breeze.jpg',
        video: '/videos/ocean-breeze.mp4'
    }
];

const VirtualScentDrawer = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedFragrance, setSelectedFragrance] = useState(fragrances[0]);

    const toggleDrawer = () => setIsOpen(!isOpen);

    return (
        <>
            {/* Trigger Button */}
            <button
                onClick={toggleDrawer}
                className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
                Try Virtual Scent
            </button>

            {/* Drawer Component */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop Overlay */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            onClick={toggleDrawer}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                        />

                        {/* Slide-in Drawer */}
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                            className="fixed right-0 top-0 h-full w-full md:w-[600px] lg:w-[700px] bg-white shadow-2xl z-50 overflow-hidden"
                        >
                            {/* Close Button */}
                            <button
                                onClick={toggleDrawer}
                                className="absolute top-6 right-6 z-10 p-2 rounded-full bg-white/90 hover:bg-white shadow-lg hover:shadow-xl transition-all duration-300 group"
                            >
                                <X className="w-6 h-6 text-gray-700 group-hover:text-gray-900 group-hover:rotate-90 transition-transform duration-300" />
                            </button>

                            {/* Drawer Content */}
                            <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                                {/* Header */}
                                <div className="px-8 py-6 border-b border-gray-100">
                                    <h2 className="text-3xl font-light tracking-wide text-gray-800">
                                        Virtual Scent Experience
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-2">
                                        Discover your signature fragrance
                                    </p>
                                </div>

                                {/* Featured Product Section */}
                                <div className="p-8">
                                    <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                                            {/* Product Details */}
                                            <div className="flex flex-col justify-center space-y-6">
                                                <div className="relative w-48 h-48 mx-auto">
                                                    <img
                                                        src={selectedFragrance.image}
                                                        alt={selectedFragrance.name}
                                                        className="w-full h-full object-contain drop-shadow-2xl"
                                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/200?text=' + selectedFragrance.name }}
                                                    />
                                                </div>

                                                <div className="text-center space-y-4">
                                                    <h3 className="text-2xl font-semibold text-gray-800">
                                                        {selectedFragrance.name}
                                                    </h3>

                                                    <button className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                                                        Buy Now
                                                    </button>

                                                    <p className="text-3xl font-light text-gray-700">
                                                        {selectedFragrance.price}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Video Section */}
                                            <div className="flex items-center justify-center">
                                                <div className="relative w-full aspect-[9/16] rounded-2xl overflow-hidden shadow-2xl bg-gray-100">
                                                    <video
                                                        key={selectedFragrance.id}
                                                        autoPlay
                                                        loop
                                                        muted
                                                        playsInline
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                                    >
                                                        <source src={selectedFragrance.video} type="video/mp4" />
                                                    </video>
                                                    <div className="hidden absolute inset-0 items-center justify-center bg-gray-200 text-gray-400">
                                                        No Video Available
                                                    </div>
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Other Fragrances List */}
                                <div className="px-8 pb-8">
                                    <h3 className="text-xl font-semibold text-gray-800 mb-6">
                                        Explore More Fragrances
                                    </h3>

                                    <div className="space-y-4">
                                        {fragrances.filter(f => f.id !== selectedFragrance.id).map((fragrance) => (
                                            <motion.div
                                                key={fragrance.id}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => setSelectedFragrance(fragrance)}
                                                className="bg-white rounded-2xl shadow-md hover:shadow-xl border border-gray-100 overflow-hidden cursor-pointer transition-all duration-300"
                                            >
                                                <div className="grid grid-cols-[1fr_120px] gap-4 p-4">
                                                    {/* Product Info */}
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-20 h-20 flex-shrink-0">
                                                            <img
                                                                src={fragrance.image}
                                                                alt={fragrance.name}
                                                                className="w-full h-full object-contain"
                                                                onError={(e) => { e.target.src = 'https://via.placeholder.com/80?text=' + fragrance.name }}
                                                            />
                                                        </div>

                                                        <div className="flex-1">
                                                            <h4 className="text-lg font-semibold text-gray-800">
                                                                {fragrance.name}
                                                            </h4>
                                                            <p className="text-xl font-light text-gray-600 mt-1">
                                                                {fragrance.price}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Video Preview */}
                                                    <div className="relative w-full aspect-[9/16] rounded-xl overflow-hidden bg-gray-50">
                                                        <video
                                                            autoPlay
                                                            loop
                                                            muted
                                                            playsInline
                                                            className="w-full h-full object-cover"
                                                        >
                                                            <source src={fragrance.video} type="video/mp4" />
                                                        </video>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default VirtualScentDrawer;
