import * as rdflib from 'rdflib';

const LAYOUT_URL = '/ontologies/app/layout.ttl';
const MANIFEST_URL = '/ontologies/app/manifest.json';

/**
 * Loads the layout ontology from the fixed path /ontologies/app/layout.ttl
 * and extracts layout configuration plus API settings.
 */
export async function loadLayoutOntology() {
  const store = rdflib.graph();

  const RDF = rdflib.Namespace('http://www.w3.org/1999/02/22-rdf-syntax-ns#');

  console.log('Loading layout ontology:', LAYOUT_URL);

  const cacheBustedUrl = `${LAYOUT_URL}?_ts=${Date.now()}`;
  const response = await fetch(cacheBustedUrl, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Failed to fetch layout ontology: ${response.statusText}`);
  }
  const turtleContent = await response.text();

  const baseMatch = turtleContent.match(/@base\s+<([^>]+)>/);
  const layoutPrefixMatch = turtleContent.match(/@prefix\s+layout:\s+<([^>]+)>/);
  const LAYOUT_NS = baseMatch?.[1] || layoutPrefixMatch?.[1] || 'http://example.org/layout#';

  console.log('Detected layout namespace:', LAYOUT_NS);

  const ns = rdflib.Namespace(LAYOUT_NS);

  rdflib.parse(turtleContent, store, LAYOUT_NS, 'text/turtle');

  const findIndividualByType = (className) => {
    const classNode = ns(className);
    const individuals = store.each(undefined, RDF('type'), classNode);
    return individuals.length > 0 ? individuals[0] : null;
  };

  const headerNode      = findIndividualByType('Header');
  const sidebarNode     = findIndividualByType('Sidebar');
  const footerNode      = findIndividualByType('Footer');
  const contentAreaNode = findIndividualByType('ContentArea');
  const layoutNode      = findIndividualByType('Layout');

  const headerTitle        = headerNode      ? store.any(headerNode,      ns('hasTitle'))   : null;
  const headerHeight       = headerNode      ? store.any(headerNode,      ns('hasHeight'))  : null;
  const headerIsFixed      = headerNode      ? store.any(headerNode,      ns('isFixed'))    : null;
  const sidebarWidth       = sidebarNode     ? store.any(sidebarNode,     ns('hasWidth'))   : null;
  const footerText         = footerNode      ? store.any(footerNode,      ns('hasText'))    : null;
  const footerHeight       = footerNode      ? store.any(footerNode,      ns('hasHeight'))  : null;
  const footerIsFixed      = footerNode      ? store.any(footerNode,      ns('isFixed'))    : null;
  const contentAreaPadding = contentAreaNode ? store.any(contentAreaNode, ns('hasPadding')) : null;

  const apiBaseUrlNode = layoutNode ? store.any(layoutNode, ns('hasApiBaseUrl')) : null;
  const bmOntologyNodes = layoutNode
    ? store.each(layoutNode, ns('hasBusinessModelOntology'), undefined)
    : [];

  const toBool = (value, fallback = true) => {
    if (!value) return fallback;
    const normalized = String(value.value).toLowerCase();
    return normalized === 'true' || normalized === '1';
  };

  const toNumber = (value, fallback) => {
    if (!value) return fallback;
    const parsed = Number.parseInt(value.value, 10);
    return Number.isNaN(parsed) ? fallback : parsed;
  };

  const result = {
    headerTitle:             headerTitle?.value        || 'Define layout:hasTitle in ontology',
    headerHeight:            toNumber(headerHeight, 64),
    headerIsFixed:           toBool(headerIsFixed, true),
    sidebarWidth:            toNumber(sidebarWidth, 200),
    footerText:              footerText?.value         || 'Define layout:hasText in ontology',
    footerHeight:            toNumber(footerHeight, 50),
    footerIsFixed:           toBool(footerIsFixed, true),
    contentAreaPadding:      toNumber(contentAreaPadding, 24),
    apiBaseUrl:              apiBaseUrlNode?.value     || 'http://127.0.0.1:5000',
    businessModelOntologies: bmOntologyNodes.map(n => n.value),
  };

  console.log('Final layout config:', result);
  return result;
}

/**
 * Discovers available views from the fixed manifest at /ontologies/app/manifest.json.
 * Each entry uses a full "file" path (e.g. "/ontologies/SmartLEM_UI/...ttl").
 */
export async function discoverViews() {
  try {
    const response = await fetch(MANIFEST_URL);

    if (!response.ok) {
      console.warn('No manifest.json found at', MANIFEST_URL);
      return [];
    }

    const manifest = await response.json();
    const views = [];

    for (const view of manifest.views || []) {
      views.push({
        name: view.name || view.file,
        path: view.file,
      });
    }

    console.log('Views discovered from manifest:', views);
    return views;
  } catch (error) {
    console.error('Error discovering views:', error);
    return [];
  }
}
