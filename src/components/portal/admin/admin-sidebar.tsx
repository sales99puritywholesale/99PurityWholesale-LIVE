'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, PanelLeftClose, PanelLeftOpen, Settings2 } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { isNavActive } from '@/lib/portal/nav';
import type { AdminNavNode } from '@/lib/portal/admin-nav-groups';
import { navIcon } from '../nav-icons';
import { cn } from '@/lib/portal/utils';


/** What differs between the two portals: where the brand links, the line under it, the card at the bottom and where "collapsed" is remembered. */
export type SidebarBrand = { root: '/hq-x7k4' | '/client'; subtitle: string; cardTitle: string; cardText: string; store: string };
const ADMIN_BRAND: SidebarBrand = { root: '/hq-x7k4', subtitle: 'Super Admin', cardTitle: 'Wholesale Operations', cardText: 'Manage orders, finance, and organizations in one place.', store: 'admin-sidebar-collapsed' };
const GROUP_ICON: Record<string, string> = { finance: 'billing', 'integrations-group': 'integrations' };

/** Light sidebar that can collapse to an icon rail (the choice is remembered in this browser). Visibility of links is cosmetic; every page re-checks access. */
export function AdminSidebar({ tree, brand = ADMIN_BRAND }: { tree: readonly AdminNavNode[]; brand?: SidebarBrand }) {
  const { root: ROOT, store: STORE } = brand;
  const pathname = usePathname() ?? '';
  const reduce = useReducedMotion();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => { try { setCollapsed(localStorage.getItem(STORE) === '1'); } catch { /* storage unavailable: stay expanded */ } }, [STORE]);
  const toggle = () => setCollapsed((c) => { const n = !c; try { localStorage.setItem(STORE, n ? '1' : '0'); } catch { /* ignore */ } return n; });

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 84 : 260 }}
      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 38 }}
      className="sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden border-r border-slate-200/70 bg-white/80 backdrop-blur lg:flex"
    >
      <div className={cn('flex items-center pb-4 pt-6', collapsed ? 'justify-center px-2' : 'justify-between px-5')}>
        {!collapsed && (
          <Link href={ROOT} prefetch={false} className="min-w-0 leading-tight">
            <span className="block truncate font-portal-heading text-[19px] font-extrabold tracking-tight text-slate-900">99PurityWholesale</span>
            <span className="block text-[13px] text-slate-500">{brand.subtitle}</span>
          </Link>
        )}
        <button type="button" onClick={toggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow">
          {collapsed ? <PanelLeftOpen aria-hidden="true" className="h-[18px] w-[18px]" /> : <PanelLeftClose aria-hidden="true" className="h-[18px] w-[18px]" />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 pb-6 pt-2">
        <nav aria-label="Primary navigation">
          <ul className="space-y-1">
            {tree.map((node) => {
              const Icon = node.key === 'operations' ? Settings2 : navIcon(GROUP_ICON[node.key] ?? node.key);
              const childActive = node.children?.some((c) => isNavActive(c.href, pathname, ROOT)) ?? false;
              const active = node.href ? isNavActive(node.href, pathname, ROOT) : false;
              const expanded = !collapsed && (open[node.key] ?? childActive);
              const row = cn('relative flex w-full items-center rounded-xl py-2.5 text-left text-sm font-medium transition-colors duration-200', collapsed ? 'justify-center px-0' : 'gap-3 px-3.5', active ? 'text-cyan-800' : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900', childActive && !active && 'text-slate-900');
              const inner = (
                <>
                  {(active || (collapsed && childActive)) && <motion.span layoutId={reduce ? undefined : 'admin-nav-pill'} className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-100 to-sky-50 shadow-[inset_3px_0_0_#06b6d4]" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                  <Icon aria-hidden="true" className="relative h-[19px] w-[19px] shrink-0" />
                  {!collapsed && <span className="relative flex-1 truncate">{node.label}</span>}
                  {!collapsed && node.children && <ChevronDown aria-hidden="true" className={cn('relative h-4 w-4 text-slate-400 transition-transform duration-300', expanded && 'rotate-180')} />}
                </>
              );
              return (
                <li key={node.key}>
                  {node.href ? (
                    <Link href={node.href} prefetch={false} title={collapsed ? node.label : undefined} aria-label={collapsed ? node.label : undefined} aria-current={active ? 'page' : undefined} className={row}>{inner}</Link>
                  ) : (
                    <>
                      <button type="button" title={collapsed ? node.label : undefined} aria-label={collapsed ? node.label : undefined} aria-expanded={expanded}
                        onClick={() => { if (collapsed) { toggle(); setOpen((o) => ({ ...o, [node.key]: true })); } else setOpen((o) => ({ ...o, [node.key]: !expanded })); }} className={row}>{inner}</button>
                      <AnimatePresence initial={false}>
                        {expanded && (
                          <motion.ul initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                            {node.children!.map((c) => {
                              const ca = isNavActive(c.href, pathname, ROOT);
                              return (
                                <li key={c.key}>
                                  <Link href={c.href} prefetch={false} aria-current={ca ? 'page' : undefined} className={cn('ml-[1.65rem] block rounded-lg border-l border-slate-200 py-2 pl-5 pr-3 text-[13px] transition-colors', ca ? 'border-cyan-500 font-semibold text-cyan-700' : 'text-slate-500 hover:text-slate-900')}>{c.label}</Link>
                                </li>
                              );
                            })}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {!collapsed && (
        <div className="m-4 overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500 via-sky-500 to-teal-400 p-4 text-white shadow-lg">
          <p className="font-portal-heading text-lg font-bold leading-tight">{brand.cardTitle}</p>
          <p className="mt-1 text-xs text-white/90">{brand.cardText}</p>
          <a href="mailto:sales@99puritywholesale.com" className="mt-3 flex items-center justify-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-slate-900 transition-transform hover:scale-[1.03]">
            Contact Support <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        </div>
      )}
    </motion.aside>
  );
}
