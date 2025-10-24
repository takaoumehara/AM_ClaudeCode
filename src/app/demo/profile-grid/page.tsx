'use client';

import { useState } from 'react';
import {
  Users,
  Sparkles,
  Filter,
  Star,
  Calendar,
  MapPin,
  Clock,
  ArrowUpRight,
  Search,
  ShieldCheck,
  MessageCircle
} from 'lucide-react';

interface ProfileCard {
  id: number;
  name: string;
  role: string;
  team: string;
  focus: string;
  location: string;
  availability: string;
  badges: string[];
  accent: 'slate' | 'blue' | 'white' | 'highlight';
  colSpan: 1 | 2 | 3;
  rowSpan?: 1 | 2;
}

const colSpanClasses: Record<ProfileCard['colSpan'], string> = {
  1: 'col-span-1',
  2: 'col-span-2',
  3: 'col-span-3'
};

const rowSpanClasses: Record<NonNullable<ProfileCard['rowSpan']>, string> = {
  1: 'row-span-1',
  2: 'row-span-2'
};

const accentClasses: Record<ProfileCard['accent'], string> = {
  slate: 'bg-slate-900/70 border border-slate-800 hover:border-slate-700',
  blue: 'bg-gradient-to-br from-sky-600/90 to-blue-700/90 border border-blue-500/40 hover:border-blue-400/60',
  white: 'bg-slate-100 text-slate-900 border border-slate-200 hover:border-slate-300',
  highlight: 'bg-amber-400 text-slate-900 border border-amber-300 hover:border-amber-200'
};

const profiles: ProfileCard[] = [
  {
    id: 1,
    name: 'Sarah Chen',
    role: 'Principal Product Designer',
    team: 'Design Systems',
    focus: 'Enterprise Design Language',
    location: 'New York • EST',
    availability: 'In office today',
    badges: ['Design Ops', 'Accessibility'],
    accent: 'slate',
    colSpan: 2,
    rowSpan: 1
  },
  {
    id: 2,
    name: 'Marcus Johnson',
    role: 'Staff Frontend Engineer',
    team: 'Experience Engineering',
    focus: 'Performance & DX',
    location: 'Remote • CST',
    availability: 'Pairing 2–4 PM',
    badges: ['React', 'DX Lab'],
    accent: 'slate',
    colSpan: 1,
    rowSpan: 1
  },
  {
    id: 3,
    name: 'Maya Patel',
    role: 'Lead UX Researcher',
    team: 'Insights Guild',
    focus: 'AI-driven Workflows',
    location: 'San Francisco • PST',
    availability: 'Research sync @ 3 PM',
    badges: ['Field Study', 'Persona Builder'],
    accent: 'white',
    colSpan: 1,
    rowSpan: 1
  },
  {
    id: 4,
    name: 'Alejandro Ruiz',
    role: 'Director of Product',
    team: 'Product Studio',
    focus: 'Roadmap Orchestration',
    location: 'Hybrid • MST',
    availability: 'Office hours 1–3 PM',
    badges: ['Strategy', 'AI Council'],
    accent: 'blue',
    colSpan: 2,
    rowSpan: 2
  },
  {
    id: 5,
    name: 'Lisa Wang, PhD',
    role: 'Staff ML Engineer',
    team: 'Intelligence Platform',
    focus: 'Realtime Personalization',
    location: 'Boston • EST',
    availability: 'Model review @ 11 AM',
    badges: ['ML Ops', 'Ethics'],
    accent: 'slate',
    colSpan: 1,
    rowSpan: 1
  },
  {
    id: 6,
    name: 'Noah Williams',
    role: 'Head of Customer Success',
    team: 'Experience Advocates',
    focus: 'Enterprise Onboarding',
    location: 'Austin • CST',
    availability: 'Traveling',
    badges: ['Voice of Customer'],
    accent: 'white',
    colSpan: 1,
    rowSpan: 1
  },
  {
    id: 7,
    name: 'Hannah Becker',
    role: 'Design Technologist',
    team: 'Prototyping Lab',
    focus: 'Spatial UI',
    location: 'Berlin • CET',
    availability: 'Async updates',
    badges: ['Three.js', 'AR'],
    accent: 'slate',
    colSpan: 1,
    rowSpan: 1
  },
  {
    id: 8,
    name: 'Amelia Rossi',
    role: 'Principal Storyteller',
    team: 'Narrative Studio',
    focus: 'Immersive Playbooks',
    location: 'Remote • GMT',
    availability: 'Narrative lab 5 PM',
    badges: ['Creative Ops'],
    accent: 'slate',
    colSpan: 1,
    rowSpan: 1
  },
  {
    id: 9,
    name: 'Jordan Lee',
    role: 'Senior Data Strategist',
    team: 'Insights Guild',
    focus: 'Signals & Telemetry',
    location: 'Seattle • PST',
    availability: 'Deep work block',
    badges: ['Data Mesh'],
    accent: 'slate',
    colSpan: 1,
    rowSpan: 1
  },
  {
    id: 10,
    name: 'Priya Natarajan',
    role: 'Director of People Ops',
    team: 'Culture Collective',
    focus: 'Hybrid Rituals',
    location: 'Toronto • EST',
    availability: '1:1 slots open',
    badges: ['People Science'],
    accent: 'white',
    colSpan: 1,
    rowSpan: 1
  }
];

const availabilityPalette: Record<string, string> = {
  'In office today': 'text-emerald-300 bg-emerald-500/10 border border-emerald-400/40',
  'Pairing 2–4 PM': 'text-sky-300 bg-sky-500/10 border border-sky-400/40',
  'Research sync @ 3 PM': 'text-amber-300 bg-amber-400/10 border border-amber-300/40',
  'Office hours 1–3 PM': 'text-violet-200 bg-violet-500/10 border border-violet-400/40',
  'Model review @ 11 AM': 'text-cyan-200 bg-cyan-500/10 border border-cyan-400/40',
  Traveling: 'text-orange-200 bg-orange-500/10 border border-orange-400/40',
  'Async updates': 'text-slate-200 bg-slate-500/10 border border-slate-400/40',
  'Narrative lab 5 PM': 'text-rose-200 bg-rose-500/10 border border-rose-400/40',
  'Deep work block': 'text-fuchsia-200 bg-fuchsia-500/10 border border-fuchsia-400/40',
  '1:1 slots open': 'text-lime-200 bg-lime-500/10 border border-lime-400/40'
};

export default function ProfileGridDesktop() {
  const [selectedProfile, setSelectedProfile] = useState<ProfileCard>(profiles[0]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-7xl mx-auto px-10 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="uppercase tracking-[0.4em] text-xs text-slate-500">Orbit • Desktop</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight">Profile Navigator</h1>
          </div>
          <div className="flex gap-4">
            <button className="flex items-center gap-2 bg-slate-900/80 border border-slate-700 rounded-2xl px-5 py-2 text-sm hover:border-slate-500 transition">
              <Filter size={16} />
              Filters
            </button>
            <button className="flex items-center gap-2 bg-sky-500 text-slate-950 rounded-2xl px-5 py-2 text-sm font-semibold shadow-lg shadow-sky-500/30">
              <Sparkles size={16} />
              Auto curate
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 auto-rows-[150px]">
          <div className="col-span-4 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400 uppercase tracking-[0.5em]">Focused View</p>
                <div className="mt-4 text-5xl font-semibold tracking-tight">{selectedProfile.name}</div>
                <div className="mt-2 text-lg text-slate-300">{selectedProfile.role}</div>
              </div>
              <div className="flex gap-3">
                {selectedProfile.badges.map(badge => (
                  <span
                    key={badge}
                    className="px-3 py-1 rounded-full bg-slate-800/80 text-xs uppercase tracking-wide text-slate-300 border border-slate-700"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-4 gap-4 text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-slate-400" />
                <span>{selectedProfile.team}</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-slate-400" />
                <span>{selectedProfile.focus}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-slate-400" />
                <span>{selectedProfile.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-slate-400" />
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${availabilityPalette[selectedProfile.availability]}`}>
                  {selectedProfile.availability}
                </span>
              </div>
            </div>
          </div>

          <div className="col-span-3 grid grid-cols-3 gap-4 auto-rows-[150px]">
            {profiles.map(profile => (
              <button
                key={profile.id}
                onMouseEnter={() => setSelectedProfile(profile)}
                onFocus={() => setSelectedProfile(profile)}
                onClick={() => setSelectedProfile(profile)}
                className={`group relative rounded-3xl p-6 text-left transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  accentClasses[profile.accent]
                } ${colSpanClasses[profile.colSpan]} ${profile.rowSpan ? rowSpanClasses[profile.rowSpan] : 'row-span-1'}`}
              >
                <div className="flex items-center justify-between text-xs uppercase tracking-widest mb-3">
                  <span className="text-slate-400">{profile.team}</span>
                  <Star
                    size={16}
                    className={`transition ${
                      selectedProfile.id === profile.id ? 'text-amber-300 fill-amber-300' : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                  />
                </div>
                <div className="text-2xl font-semibold leading-tight">{profile.name}</div>
                <p className={`mt-2 text-sm ${profile.accent === 'white' || profile.accent === 'highlight' ? 'text-slate-700' : 'text-slate-300'}`}>
                  {profile.role}
                </p>
                <p className={`mt-6 text-xs uppercase tracking-[0.3em] ${
                  profile.accent === 'white' || profile.accent === 'highlight' ? 'text-slate-600' : 'text-slate-400'
                }`}>
                  Focus
                </p>
                <p className={`text-sm font-medium ${
                  profile.accent === 'white' || profile.accent === 'highlight' ? 'text-slate-800' : 'text-slate-200'
                }`}>
                  {profile.focus}
                </p>
                <div className="mt-6 flex items-center justify-between text-xs">
                  <span className={`px-3 py-1 rounded-full ${availabilityPalette[profile.availability]}`}>{profile.availability}</span>
                  <span className={`flex items-center gap-1 ${
                    profile.accent === 'white' || profile.accent === 'highlight' ? 'text-slate-700' : 'text-slate-300'
                  }`}>
                    View capsule
                    <ArrowUpRight size={14} />
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="col-span-1 row-span-4 flex flex-col gap-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Shortlist</p>
                <button className="p-2 rounded-2xl bg-slate-800 text-slate-300 hover:text-white">
                  <Search size={16} />
                </button>
              </div>
              <div className="space-y-4">
                {profiles.slice(0, 4).map(profile => (
                  <div key={profile.id} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-medium ${selectedProfile.id === profile.id ? 'text-white' : 'text-slate-300'}`}>
                        {profile.name}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.3em] text-slate-500">{profile.team.split(' ')[0]}</span>
                    </div>
                    <p className="text-xs text-slate-500">{profile.role}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
                <Calendar size={16} />
                Today&apos;s rituals
              </div>
              <div className="space-y-3 text-xs text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Standup synthesis</span>
                  <span className="text-slate-200">09:30</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Design systems review</span>
                  <span className="text-slate-200">12:00</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Intelligence lab sync</span>
                  <span className="text-slate-200">16:30</span>
                </div>
              </div>
              <button className="w-full flex items-center justify-between rounded-2xl bg-slate-800/80 px-4 py-3 text-xs uppercase tracking-[0.4em] text-slate-300 hover:text-white">
                Timeline
                <ArrowUpRight size={16} />
              </button>
            </div>

            <div className="bg-gradient-to-br from-emerald-400 via-teal-400 to-sky-400 text-slate-950 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck size={18} />
                Safe to introduce
              </div>
              <p className="text-sm leading-relaxed">
                This shortlist has balanced time zones, coverage and skills. Share the capsule with the team?
              </p>
              <button className="w-full flex items-center justify-between rounded-2xl bg-slate-950/10 px-4 py-3 text-xs uppercase tracking-[0.4em]">
                Share alignment
                <ArrowUpRight size={16} />
              </button>
            </div>

            <div className="bg-orange-500 text-slate-950 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MessageCircle size={18} />
                Start intro thread
              </div>
              <p className="text-sm leading-relaxed">
                Launch a warm intro with context, goals and calendar slots pre-loaded for everyone selected.
              </p>
              <button className="w-full flex items-center justify-between rounded-2xl bg-orange-600/60 px-4 py-3 text-xs uppercase tracking-[0.4em] text-orange-50 hover:bg-orange-600/80">
                Compose
                <ArrowUpRight size={16} />
              </button>
            </div>
          </div>

          <div className="col-span-4 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-slate-500">Signals</p>
              <p className="mt-2 text-sm text-slate-300">
                68 profiles match your sprint criteria • 12 have immediate availability • 6 share your current OKR focus
              </p>
            </div>
            <div className="flex gap-3">
              <button className="px-5 py-2 rounded-2xl text-xs uppercase tracking-[0.4em] bg-slate-800 text-slate-300 hover:text-white">
                Export capsule
              </button>
              <button className="px-5 py-2 rounded-2xl text-xs uppercase tracking-[0.4em] bg-sky-500 text-slate-950 font-semibold">
                Align squad
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
