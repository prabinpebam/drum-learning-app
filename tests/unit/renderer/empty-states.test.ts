import { describe, it, expect } from 'vitest';
import {
  drumSvg,
  chartSvg,
  videoSvg,
  chatSvg,
  midiSvg,
  renderEmptyState,
} from '../../../src/components/empty-states';

describe('Empty State Illustrations', () => {
  it('drumSvg returns SVG markup', () => {
    const svg = drumSvg();
    expect(svg).toContain('<svg');
    expect(svg).toContain('</svg>');
    expect(svg).toContain('currentColor');
  });

  it('chartSvg returns SVG markup', () => {
    const svg = chartSvg();
    expect(svg).toContain('<svg');
    expect(svg).toContain('</svg>');
  });

  it('videoSvg returns SVG markup', () => {
    const svg = videoSvg();
    expect(svg).toContain('<svg');
    expect(svg).toContain('</svg>');
  });

  it('chatSvg returns SVG markup', () => {
    const svg = chatSvg();
    expect(svg).toContain('<svg');
    expect(svg).toContain('</svg>');
  });

  it('midiSvg returns SVG markup', () => {
    const svg = midiSvg();
    expect(svg).toContain('<svg');
    expect(svg).toContain('</svg>');
  });
});

describe('renderEmptyState', () => {
  it('renders title and description', () => {
    const html = renderEmptyState({
      svg: '<svg></svg>',
      title: 'No data',
      description: 'Nothing to show',
    });
    expect(html).toContain('No data');
    expect(html).toContain('Nothing to show');
    expect(html).toContain('empty-state__title');
    expect(html).toContain('empty-state__description');
  });

  it('renders SVG illustration', () => {
    const html = renderEmptyState({
      svg: '<svg id="test-svg"></svg>',
      title: 'Test',
      description: 'Test desc',
    });
    expect(html).toContain('<svg id="test-svg"></svg>');
    expect(html).toContain('empty-state__illustration');
  });

  it('renders action button when provided', () => {
    const html = renderEmptyState({
      svg: '<svg></svg>',
      title: 'Empty',
      description: 'Nothing here',
      actionLabel: 'Get Started',
      actionId: 'start-btn',
    });
    expect(html).toContain('Get Started');
    expect(html).toContain('id="start-btn"');
    expect(html).toContain('empty-state__action');
  });

  it('does not render action button when not provided', () => {
    const html = renderEmptyState({
      svg: '<svg></svg>',
      title: 'Empty',
      description: 'Nothing here',
    });
    expect(html).not.toContain('empty-state__action');
    expect(html).not.toContain('<button');
  });
});
