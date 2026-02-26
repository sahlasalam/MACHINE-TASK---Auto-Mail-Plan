import { useCallback, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  MiniMap,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { getMailPlan, updateMailPlan } from '../api/mailPlans';
import SendEmailNode from '../components/nodes/SendEmailNode';
import NodeConfigPanel from '../components/NodeConfigPanel';

const nodeTypes = { sendEmail: SendEmailNode };
const defaultPos = { x: 250, y: 100 };

function planToFlow(plan) {
  const nodes = (plan?.nodes || []).map((n) => ({
    ...n,
    type: n.type || 'sendEmail',
  }));
  const edges = plan?.edges || [];
  if (nodes.length === 0) {
    nodes.push({
      id: '1',
      type: 'sendEmail',
      position: defaultPos,
      data: { trigger: 'on_signup', subject: '' },
    });
  }
  return { nodes, edges };
}

function flowToPlan(nodes, edges) {
  return {
    nodes: nodes.map(({ id, type, position, data }) => ({
      id,
      type: type || 'sendEmail',
      position,
      data,
    })),
    edges: edges.map(({ id, source, target }) => ({ id, source, target })),
  };
}

export default function Builder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(!!id);
  const [saveStatus, setSaveStatus] = useState('');
  const [selectedNode, setSelectedNode] = useState(null);

  const initialNodes = id
    ? []
    : [{ id: '1', type: 'sendEmail', position: defaultPos, data: { trigger: 'on_signup', subject: '' } }];
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    if (!id) {
      setNodes([{ id: '1', type: 'sendEmail', position: defaultPos, data: { trigger: 'on_signup', subject: '' } }]);
      setEdges([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    getMailPlan(id)
      .then((data) => {
        if (cancelled) return;
        setPlan(data);
        const { nodes: n, edges: e } = planToFlow(data);
        setNodes(n);
        setEdges(e);
      })
      .catch((e) => {
        if (!cancelled) setSaveStatus(e.response?.data?.error ?? 'Could not load plan.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id]);

  const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges]);
  const onNodeClick = useCallback((_, node) => setSelectedNode(node), []);
  const onPaneClick = useCallback(() => setSelectedNode(null), []);

  const addNode = useCallback(() => {
    const newId = `n-${Date.now()}`;
    setNodes((nds) => [
      ...nds,
      {
        id: newId,
        type: 'sendEmail',
        position: { x: 250, y: (nds.length + 1) * 120 },
        data: { trigger: 'on_signup', subject: '' },
      },
    ]);
    setSelectedNode({ id: newId, data: {} });
  }, [setNodes]);

  const updateNodeData = useCallback(
    (dataUpdate) => {
      if (!selectedNode) return;
      setNodes((nds) =>
        nds.map((n) =>
          n.id === selectedNode.id ? { ...n, data: { ...n.data, ...dataUpdate } } : n
        )
      );
      setSelectedNode((prev) => (prev ? { ...prev, data: { ...prev.data, ...dataUpdate } } : null));
    },
    [selectedNode, setNodes]
  );

  const save = async () => {
    setSaveStatus('');
    const payload = flowToPlan(nodes, edges);
    const name = plan?.name ?? 'New Mail Plan';
    const subject = nodes[0]?.data?.subject ?? '';
    try {
      if (id) {
        await updateMailPlan(id, {
          name,
          subject,
          nodes: payload.nodes,
          edges: payload.edges,
          status: plan?.status ?? 'draft',
        });
        setSaveStatus('Saved.');
      } else {
        setSaveStatus('Create a plan from the list first, then edit here.');
      }
    } catch (e) {
      setSaveStatus(e.response?.data?.error ?? 'Save failed.');
    }
  };

  if (loading && id) {
    return (
      <div className="flex items-center justify-center py-16">
        <span className="text-slate-500 text-sm">Loading plan…</span>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-10rem)] rounded-xl border border-slate-200 bg-slate-50/50 relative overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background gap={16} color="rgb(148 163 184 / 0.4)" />
        <Controls className="!shadow-soft !rounded-lg !border-slate-200" />
        <MiniMap className="!bg-white !rounded-lg !border !border-slate-200 !shadow-soft" />
        <Panel position="top-left" className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-ghost bg-white/90 shadow-soft border border-slate-200"
          >
            ← Back to list
          </button>
          <button type="button" onClick={addNode} className="btn-primary">
            + Add email step
          </button>
          {id && (
            <button
              type="button"
              onClick={save}
              className="bg-slate-700 text-white font-medium rounded-lg px-4 py-2 hover:bg-slate-800 transition-colors"
            >
              Save
            </button>
          )}
          {saveStatus && (
            <span className="px-3 py-2 text-sm text-slate-600 bg-white/90 rounded-lg border border-slate-200">
              {saveStatus}
            </span>
          )}
        </Panel>
      </ReactFlow>
      {selectedNode && (
        <NodeConfigPanel
          node={selectedNode}
          onUpdate={updateNodeData}
          onClose={() => setSelectedNode(null)}
        />
      )}
    </div>
  );
}
