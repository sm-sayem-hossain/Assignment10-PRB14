"use client";

import React from "react";
import { motion } from "framer-motion";

export function LoginIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 600"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Minimalist GreenBasket organic grocery studio illustration"
    >
      <defs>
        <linearGradient id="studioWall" x1="0" y1="0" x2="640" y2="410" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6ECE0" />
          <stop offset="55%" stopColor="#F5F7EF" />
          <stop offset="100%" stopColor="#DDE5D5" />
        </linearGradient>

        <linearGradient id="studioFloor" x1="320" y1="388" x2="320" y2="600" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#243B24" />
          <stop offset="100%" stopColor="#142414" />
        </linearGradient>

        <radialGradient id="windowGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(180 150) rotate(35) scale(340 240)">
          <stop stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="tableTop" x1="120" y1="330" x2="430" y2="390" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2C472C" />
          <stop offset="100%" stopColor="#172A17" />
        </linearGradient>

        <linearGradient id="crateWood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E6D5B8" />
          <stop offset="100%" stopColor="#C9B28C" />
        </linearGradient>

        <linearGradient id="crateWoodDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B8A079" />
          <stop offset="100%" stopColor="#947D58" />
        </linearGradient>

        <linearGradient id="bagPaper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EFE5D0" />
          <stop offset="100%" stopColor="#D6C4A1" />
        </linearGradient>

        <linearGradient id="potCeramic" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DFE5D9" />
        </linearGradient>

        <radialGradient id="tomatoGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#DF6A57" />
          <stop offset="100%" stopColor="#A63A2B" />
        </radialGradient>

        <radialGradient id="avocadoGrad" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#4F6E42" />
          <stop offset="100%" stopColor="#1F341D" />
        </radialGradient>

        <linearGradient id="leafMain" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4B6E43" />
          <stop offset="100%" stopColor="#1C2F1C" />
        </linearGradient>

        <linearGradient id="leafLight" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#8AA86B" />
          <stop offset="100%" stopColor="#45643D" />
        </linearGradient>

        <linearGradient id="bottleGlass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F2F4EC" />
          <stop offset="100%" stopColor="#DCE2D5" />
        </linearGradient>

        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      {/* Background Wall & Floor */}
      <rect width="640" height="402" fill="url(#studioWall)" />
      <rect width="640" height="402" fill="url(#windowGlow)" />
      <rect y="392" width="640" height="208" fill="url(#studioFloor)" />
      <line x1="0" y1="392" x2="640" y2="392" stroke="#182918" strokeWidth="1.5" strokeOpacity="0.22" />

      {/* Minimal Left Cabinet Silhouette */}
      <g opacity="0.96">
        <ellipse cx="48" cy="432" rx="44" ry="8" fill="#0B160B" opacity="0.35" />
        <rect x="-12" y="218" width="98" height="214" rx="20" fill="url(#potCeramic)" />
        <rect x="6" y="246" width="62" height="2" rx="1" fill="#D5DDD0" />
        {/* Small Cactus on Cabinet */}
        <rect x="18" y="182" width="38" height="36" rx="10" fill="#FFFFFF" />
        <rect x="26" y="142" width="22" height="44" rx="11" fill="url(#leafMain)" />
        <path d="M26 164C16 164 14 156 14 148C14 143 18 140 22 140C24 140 26 142 26 145" fill="#3D5B37" />
        <path d="M48 158C58 158 60 150 60 144C60 139 56 136 52 136" fill="#4D6F45" />
      </g>

      {/* Minimalist Studio Wall Clock */}
      <g transform="translate(418 118)">
        <circle cx="4" cy="7" r="30" fill="#1C2F1C" opacity="0.14" filter="url(#softShadow)" />
        <circle r="30" fill="#1C2F1C" />
        <circle r="24" fill="#F9FAF4" />
        <line x1="0" y1="0" x2="0" y2="-13" stroke="#1C2F1C" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="0" y1="0" x2="9" y2="-6" stroke="#1C2F1C" strokeWidth="2.4" strokeLinecap="round" />
        <circle r="2.6" fill="#C9DC73" />
      </g>

      {/* Subtle Ambient Floating Arc */}
      <motion.circle
        cx="132"
        cy="126"
        r="12"
        fill="#C9DC73"
        fillOpacity="0.45"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.circle
        cx="318"
        cy="104"
        r="5.5"
        fill="#1C2F1C"
        fillOpacity="0.18"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
      />

      {/* Contact Shadow under Table */}
      <ellipse cx="272" cy="512" rx="184" ry="22" fill="#091309" opacity="0.45" filter="url(#softShadow)" />

      {/* Minimalist Studio Table */}
      <g>
        {/* Back Legs */}
        <path d="M168 372L144 494" stroke="#E4EAE0" strokeWidth="10" strokeLinecap="round" />
        <path d="M362 372L384 494" stroke="#E4EAE0" strokeWidth="10" strokeLinecap="round" />
        {/* Front Legs */}
        <path d="M142 380L116 510" stroke="#F9FAF4" strokeWidth="12" strokeLinecap="round" />
        <path d="M398 380L424 510" stroke="#F9FAF4" strokeWidth="12" strokeLinecap="round" />
        {/* Leg Caps */}
        <circle cx="116" cy="510" r="6.5" fill="#DCE2D7" />
        <circle cx="424" cy="510" r="6.5" fill="#DCE2D7" />
        <circle cx="144" cy="494" r="5.5" fill="#C9D2C4" />
        <circle cx="384" cy="494" r="5.5" fill="#C9D2C4" />
        {/* Tabletop Slab */}
        <rect x="92" y="346" width="358" height="36" rx="16" fill="#101E10" />
        <rect x="92" y="336" width="358" height="34" rx="15" fill="url(#tableTop)" />
        <rect x="104" y="340" width="334" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.1" />
      </g>

      {/* Kraft Paper Grocery Bag (Back-Left of Table) */}
      <g>
        <motion.g
          animate={{ rotate: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "178px 250px" }}
        >
          <path d="M158 258C142 222 132 192 146 176C162 184 176 218 178 258Z" fill="url(#leafMain)" />
          <path d="M180 258C178 210 186 168 202 158C214 176 208 218 194 258Z" fill="url(#leafLight)" />
          <path d="M196 258C212 226 226 202 238 196C236 220 220 246 202 258Z" fill="#3B5B36" />
        </motion.g>
        {/* Baguette Peeking */}
        <path d="M196 208C204 180 232 178 228 214L214 274L184 268Z" fill="#D9A86C" />
        <path d="M202 214L216 206" stroke="#B68247" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M198 232L212 224" stroke="#B68247" strokeWidth="2.5" strokeLinecap="round" />
        {/* Bag Body */}
        <path d="M136 256L224 256L218 352L142 352Z" fill="url(#bagPaper)" />
        <path d="M224 256L242 264L236 346L218 352Z" fill="#C4B089" />
        <path d="M136 256L146 244L216 244L224 256Z" fill="#F6EEDF" />
      </g>

      {/* Glass Milk / Cold-Pressed Bottle */}
      <g transform="translate(364 238)">
        <rect x="6" y="34" width="46" height="80" rx="18" fill="url(#bottleGlass)" />
        <rect x="18" y="8" width="22" height="32" rx="6" fill="url(#bottleGlass)" />
        <rect x="15" y="0" width="28" height="11" rx="5.5" fill="#1C2F1C" />
        <rect x="12" y="64" width="34" height="34" rx="8" fill="#1C2F1C" />
        <rect x="18" y="75" width="22" height="3" rx="1.5" fill="#C9DC73" />
        <rect x="20" y="83" width="18" height="2.5" rx="1.25" fill="#F9FAF4" opacity="0.65" />
      </g>

      {/* Wooden Produce Crate (Hero Center) */}
      <g>
        {/* Produce Overflowing Inside Crate */}
        <motion.g
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Leafy Greens */}
          <path d="M250 288C234 246 244 218 268 224C282 238 282 268 274 288Z" fill="url(#leafLight)" />
          <path d="M292 288C288 242 308 214 332 222C342 240 330 272 316 288Z" fill="url(#leafMain)" />
          {/* Whole Avocado */}
          <ellipse cx="268" cy="276" rx="22" ry="27" transform="rotate(-14 268 276)" fill="url(#avocadoGrad)" />
          <ellipse cx="262" cy="264" rx="6" ry="9" transform="rotate(-14 262 264)" fill="#88A873" opacity="0.35" />
          {/* Vine Tomatoes */}
          <circle cx="312" cy="276" r="20" fill="url(#tomatoGrad)" />
          <circle cx="305" cy="268" r="5" fill="#FFFFFF" opacity="0.32" />
          <circle cx="344" cy="284" r="18" fill="url(#tomatoGrad)" />
          <circle cx="338" cy="277" r="4" fill="#FFFFFF" opacity="0.3" />
          {/* Fresh Lemon / Citrus Accent */}
          <ellipse cx="288" cy="292" rx="18" ry="15" fill="#E3D26F" />
          <ellipse cx="283" cy="287" rx="5" ry="3.5" fill="#FFFFFF" opacity="0.4" />
        </motion.g>

        {/* Crate Front Slats */}
        <rect x="228" y="286" width="136" height="68" rx="10" fill="url(#crateWoodDark)" />
        <rect x="224" y="286" width="144" height="22" rx="6" fill="url(#crateWood)" />
        <rect x="224" y="314" width="144" height="20" rx="6" fill="url(#crateWood)" />
        <rect x="224" y="338" width="144" height="18" rx="6" fill="url(#crateWood)" />
        <rect x="272" y="294" width="48" height="7" rx="3.5" fill="#1C2F1C" opacity="0.18" />
      </g>

      {/* Avocado Half Resting Front-Left on Table */}
      <g transform="translate(152 332)">
        <ellipse cx="0" cy="18" rx="22" ry="6" fill="#0B160B" opacity="0.35" />
        <ellipse cx="0" cy="0" rx="18" ry="21" transform="rotate(24)" fill="#243C21" />
        <ellipse cx="0" cy="0" rx="14" ry="17" transform="rotate(24)" fill="#C9DC73" />
        <circle cx="2" cy="4" r="7.5" fill="#6E492D" />
        <circle cx="0" cy="2" r="2.2" fill="#FFFFFF" opacity="0.28" />
      </g>

      {/* Floor Ceramic Planter (Right) */}
      <g transform="translate(468 258)">
        <ellipse cx="44" cy="228" rx="52" ry="12" fill="#081208" opacity="0.4" filter="url(#softShadow)" />
        {/* Botanical Tall Leaves */}
        <motion.g
          animate={{ rotate: [-1.2, 1.2, -1.2] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "44px 128px" }}
        >
          <path d="M40 132C24 88 22 24 38 6C52 30 56 88 46 132Z" fill="url(#leafMain)" />
          <path d="M36 136C8 102 -2 58 8 38C28 56 42 98 40 136Z" fill="#4B6E43" />
          <path d="M50 136C74 100 90 62 82 40C62 60 52 96 46 136Z" fill="url(#leafLight)" />
        </motion.g>
        {/* Minimal Ribbed White Ceramic Pot */}
        <path d="M10 128H78L70 222C69.4 227 65.2 231 60 231H28C22.8 231 18.6 227 18 222L10 128Z" fill="url(#potCeramic)" />
        <rect x="6" y="120" width="76" height="14" rx="7" fill="#FFFFFF" />
        <line x1="28" y1="142" x2="32" y2="218" stroke="#D5DDD0" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        <line x1="58" y1="142" x2="54" y2="218" stroke="#D5DDD0" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      </g>
    </svg>
  );
}
