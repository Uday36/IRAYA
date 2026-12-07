import React from 'react';
import { Helmet } from 'react-helmet-async';

interface InfoPageProps {
  title: string;
  eyebrow?: string;
  body: string;
}

const InfoPage: React.FC<InfoPageProps> = ({
  title,
  eyebrow = 'IRAYA',
  body,
}) => (
  <>
    <Helmet>
      <title>{title} — IRAYA</title>
    </Helmet>
    <div className="container-iraya max-w-3xl py-16 md:py-24">
      <p className="text-[11px] tracking-[0.25em] uppercase text-[#77736D] mb-3">
        {eyebrow}
      </p>
      <h1
        className="text-4xl md:text-5xl font-light text-[#252525] mb-8"
        style={{ fontFamily: 'var(--font-serif)' }}
      >
        {title}
      </h1>
      <div className="text-sm md:text-base text-[#77736D] leading-relaxed whitespace-pre-line bg-white border border-[#DEDAD2] p-8">
        {body}
      </div>
    </div>
  </>
);

export default InfoPage;
