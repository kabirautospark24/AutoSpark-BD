import { useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { SparkPilotApp } from '../sparkai/components/SparkPilotApp';

export function SparkPilotPage() {
  const { language } = useLanguage();
  const mainLabel = language === 'bn' ? 'অটোস্পার্ক দ্বারা SparkPilot' : 'SparkPilot by AutoSpark';
  const heading = language === 'bn' ? 'SparkPilot সহকারী' : 'SparkPilot Assistant';

  useEffect(() => {
    const body = document.body;
    const html = document.documentElement;
    const prev = {
      bodyPadTop: body.style.paddingTop,
      bodyPadBottom: body.style.paddingBottom,
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
    };
    body.style.paddingTop = '0';
    body.style.paddingBottom = '0';
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      body.style.paddingTop = prev.bodyPadTop;
      body.style.paddingBottom = prev.bodyPadBottom;
      html.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.bodyOverflow;
    };
  }, []);

  return (
    <main aria-label={mainLabel}>
      <h1 className="sr-only">{heading}</h1>
      <SparkPilotApp />
    </main>
  );
}
