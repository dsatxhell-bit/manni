import Link from 'next/link';
import {cn} from '@/lib/utils';
import type {ReactNode} from 'react';

export function Container({children,className}:{children:ReactNode;className?:string}){return <div className={cn('mx-auto w-full max-w-7xl px-5 sm:px-7',className)}>{children}</div>}
export function Button({children,href,className,type='button'}:{children:ReactNode;href?:string;className?:string;type?:'button'|'submit'}){const c=cn('inline-flex min-h-11 items-center justify-center border border-ink bg-ink px-5 py-2.5 font-semibold text-paper transition hover:-translate-y-0.5 hover:bg-stamp hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50',className);return href?<Link className={c} href={href}>{children}</Link>:<button className={c} type={type}>{children}</button>}
export function Badge({children,tone='ink'}:{children:ReactNode;tone?:'ink'|'green'|'amber'|'stamp'}){return <span className={cn('stamp inline-block px-2 py-1 text-[10px] font-bold',tone==='green'&&'text-verified',tone==='amber'&&'text-amber',tone==='stamp'&&'text-stamp',tone==='ink'&&'text-ink')}>{children}</span>}
export function LedgerRow({label,value}:{label:string;value:ReactNode}){return <div className="flex items-center justify-between gap-4 border-b border-ink/15 py-2.5 text-sm"><span className="text-ink/65">{label}</span><span className="mono text-right font-semibold">{value}</span></div>}
export function SectionHeading({eyebrow,title,copy}:{eyebrow:string;title:string;copy?:string}){return <div className="max-w-3xl"><p className="section-kicker">{eyebrow}</p><h2 className="display mt-3 text-4xl font-bold uppercase leading-none sm:text-5xl">{title}</h2>{copy&&<p className="mt-4 text-base leading-7 text-ink/65">{copy}</p>}</div>}
