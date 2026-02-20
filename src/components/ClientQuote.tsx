'use client';

import { useState, useEffect } from 'react';

const quotes = [
    "اللهم بلغنا رمضان لا فاقدين ولا مفقودين",
    "من صام رمضان إيماناً واحتساباً غفر له ما تقدم من ذنبه",
    "شهر رمضان الذي أنزل فيه القرآن هدى للناس وبينات من الهدى والفرقان",
    "اللهم اجعلنا من عتقائك من النار في هذا الشهر الكريم",
];

export default function ClientQuote() {
    const [quote, setQuote] = useState('');

    useEffect(() => {
        setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
    }, []);

    return (
        <h1 className="text-3xl md:text-5xl font-bold mb-6 leading-relaxed max-w-4xl mx-auto drop-shadow-lg">
            {quote || "شهر رمضان الذي أنزل فيه القرآن"}
        </h1>
    );
}
