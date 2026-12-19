import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { BaseProps } from '../types';

export interface TreeNode {
  id: string;
  label: string;
  meta?: React.ReactNode;
  children?: TreeNode[];
}

interface TreeRowProps {
  node: TreeNode;
  depth: number;
}

const TreeRow: React.FC<TreeRowProps> = ({ node, depth }) => {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <>
      <div
        className="regimen-ui-tree__row"
        style={{ paddingLeft: `calc(var(--regimen-space-4) * ${depth})` }}
      >
        <span
          className={['regimen-ui-tree__expand', hasChildren ? '' : 'regimen-ui-tree__expand--leaf'].filter(Boolean).join(' ')}
          onClick={() => hasChildren && setExpanded(v => !v)}
          role={hasChildren ? 'button' : undefined}
          aria-expanded={hasChildren ? expanded : undefined}
        >
          {hasChildren && <ChevronRight className={['regimen-ui-tree__chevron', expanded ? 'regimen-ui-tree__chevron--open' : ''].join(' ')} />}
        </span>
        <span className="regimen-ui-tree__label">{node.label}</span>
        {node.meta && <span className="regimen-ui-tree__meta">{node.meta}</span>}
      </div>
      {expanded && hasChildren && node.children!.map(child => (
        <TreeRow key={child.id} node={child} depth={depth + 1} />
      ))}
    </>
  );
};

interface TreeTableProps extends BaseProps {
  nodes: TreeNode[];
}

export const TreeTable: React.FC<TreeTableProps> = ({ nodes, className = '' }) => (
  <div className={['regimen-ui-tree', className].filter(Boolean).join(' ')}>
    {nodes.map(node => <TreeRow key={node.id} node={node} depth={0} />)}
  </div>
);
