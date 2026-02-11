import { MenuIcon, XIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { motion } from "framer-motion";
import logo from "../assets/logo.png";
import { Link, useNavigate } from "react-router-dom";
export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    const links = [
        { name: 'Home', href: '/' },
        { name: 'Agents', href: '#agents' },
        { name: 'Use Cases', href: '#use-cases' },
        { name: 'Pricing', href: '#pricing' },
        { name: 'Docs', href: '#docs' }
    ];

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 50) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener('scroll', handleScroll);

        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    const navigation = useNavigate()

    return (
        <>
            <motion.nav className={`sticky top-0 z-50 flex w-full items-center justify-between px-4 py-3.5 md:px-16 lg:px-24 transition-colors ${isScrolled ? 'bg-white/15 backdrop-blur-lg' : ''}`}
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1 }}
            >
                <Link to="/">
                    <img src={logo} alt='logo' width={150} height={100} />
                </Link>

                <div className='hidden items-center space-x-10 md:flex'>

                    <Link to='/' className='transition hover:text-gray-300'>Home</Link>
                    <Link to='/genrate' className='transition hover:text-gray-300'>Genrate</Link>
                    <Link to='/my-genration' className='transition hover:text-gray-300'>My Genrations</Link>
                    <Link to='/pricing' className='transition hover:text-gray-300'>Pricing</Link>
                    <Link to='/contact' className='transition hover:text-gray-300'>Contact Us</Link>
                    <button onClick={() => navigation("/login")} className='transition active:scale-90 btn glass'>
                        Get Started
                    </button>

                </div>

                <button onClick={() => setIsOpen(true)} className='transition active:scale-90 md:hidden'>
                    <MenuIcon className='size-6.5' />
                </button>
            </motion.nav>

            <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black/20 text-lg font-medium backdrop-blur-2xl transition duration-300 md:hidden ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <Link to='/'   onClick={() => setIsOpen(false)}>Home</Link>
                <Link to='/genrate'   onClick={() => setIsOpen(false)}>Genrate</Link>
                <Link to='/my-genration'   onClick={() => setIsOpen(false)}>My Genrations</Link>
                <Link to='/pricing'   onClick={() => setIsOpen(false)}>Pricing</Link>
                <Link to='/contact'  onClick={() => setIsOpen(false)}>Contact Us</Link>
                <Link to='/login' className='btn glass mt-5'  onClick={() => setIsOpen(false)}>Login</Link>


               

                <button onClick={() => setIsOpen(false)} className='rounded-md p-2 glass'>
                    <XIcon />
                </button>   
            </div >
        </>
    );
}
