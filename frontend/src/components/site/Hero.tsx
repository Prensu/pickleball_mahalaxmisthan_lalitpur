"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { site } from "@/config/site";
import { Icon } from "@/components/ui/Icon";

export function Hero() {
  const [index, setIndex] = useState(0);
  const { hero } = site;
  const photo = hero.photos[index];
  function step(direction: number) {
    setIndex(
      (value) => (value + direction + hero.photos.length) % hero.photos.length,
    );
  }
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <Image
        key={photo.src}
        className={index === 0 ? "hero-photo" : "hero-photo detail-photo"}
        src={photo.src}
        alt={photo.alt}
        fill
        sizes="100vw"
        preload={index === 0}
      />
      <div className="hero-shade" />
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="kicker light">
            <span />
            {hero.eyebrow}
          </p>
          <h1 id="hero-heading">
            {hero.title[0]}
            <br />
            <em>{hero.title[1]}</em>
          </h1>
          <p className="hero-intro">{hero.intro}</p>
          <div className="hero-actions">
            <Link href="/book" className="btn lime">
              <Icon name="calendar" size={18} />
              Book a court
            </Link>
            <a href="#courts" className="hero-secondary">
              Explore the courts <Icon name="down" size={16} />
            </a>
          </div>
        </div>
        <div className="photo-controls" aria-label="Club photographs">
          <span aria-live="polite">{photo.label}</span>
          <button aria-label="Previous photo" onClick={() => step(-1)}>
            <Icon name="chevron" size={16} className="rotate-180" />
          </button>
          <button aria-label="Next photo" onClick={() => step(1)}>
            <Icon name="chevron" size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
