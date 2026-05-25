'use client';

export function Footer() {
    return (
        <footer className="bg-white border-t border-neutral-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    {/* Brand Info */}
                    <div className="flex flex-col items-center md:items-start gap-2">
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center shadow-sm">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                </svg>
                            </div>
                            <span className="text-sm font-semibold text-neutral-900">Restaurant Operations</span>
                        </div>
                        <p className="text-xs text-neutral-500">
                            Intelligent inventory management for restaurants
                        </p>
                    </div>

                    {/* Links & Version */}
                    <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="flex gap-6 text-sm text-neutral-600">
                            <a href="#" className="hover:text-neutral-900 transition-colors">Documentation</a>
                            <a href="#" className="hover:text-neutral-900 transition-colors">Support</a>
                            <a href="#" className="hover:text-neutral-900 transition-colors">Privacy</a>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-neutral-500">
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                            </svg>
                            <span>Version 1.0.0</span>
                        </div>
                    </div>
                </div>

                {/* Copyright */}
                <div className="mt-6 pt-6 border-t border-neutral-200 text-center">
                    <p className="text-xs text-neutral-500">
                        © 2026 Restaurant Operations. Built for Indian restaurant owners.
                    </p>
                </div>
            </div>
        </footer>
    );
}
