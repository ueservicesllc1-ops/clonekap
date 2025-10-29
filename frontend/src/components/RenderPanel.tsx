import React, { useState, useEffect } from 'react';
import { Play, Download, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { RenderSettings } from '../types/timeline';

interface RenderPanelProps {
  projectId: string;
  onRenderStart: (settings: RenderSettings) => void;
}

interface Render {
  id: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  progress: number;
  resultUrl?: string;
  error?: string;
  createdAt: string;
  completedAt?: string;
}

export const RenderPanel: React.FC<RenderPanelProps> = ({ projectId, onRenderStart }) => {
  const [settings, setSettings] = useState<RenderSettings>({
    compositionId: 'VideoComposition',
    fps: 30,
    width: 1080,
    height: 1920,
    quality: 100,
    scale: 1
  });
  
  const [renders, setRenders] = useState<Render[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRenders();
  }, [projectId]);

  const fetchRenders = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('/api/renders', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setRenders(data.renders || []);
      }
    } catch (err) {
      console.error('Failed to fetch renders:', err);
    }
  };

  const startRender = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`/api/projects/${projectId}/render`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        const data = await response.json();
        onRenderStart(settings);
        fetchRenders(); // Refresh renders list
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to start render');
      }
    } catch (err) {
      setError('Failed to start render');
    } finally {
      setLoading(false);
    }
  };

  const downloadRender = async (renderId: string) => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`/api/renders/${renderId}/download`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        window.open(data.downloadUrl, '_blank');
      }
    } catch (err) {
      console.error('Failed to download render:', err);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'PROCESSING':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'FAILED':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'PROCESSING':
        return 'bg-blue-100 text-blue-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      case 'CANCELLED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold">Render</h3>
      </div>

      {/* Render Settings */}
      <div className="p-4 space-y-4">
        <div className="space-y-4">
          <div>
            <label className="form-label">Resolution</label>
            <select
              value={`${settings.width}x${settings.height}`}
              onChange={(e) => {
                const [width, height] = e.target.value.split('x').map(Number);
                setSettings({ ...settings, width, height });
              }}
              className="form-input"
            >
              <option value="1080x1920">1080x1920 (9:16)</option>
              <option value="1920x1080">1920x1080 (16:9)</option>
              <option value="1080x1080">1080x1080 (1:1)</option>
              <option value="720x1280">720x1280 (9:16)</option>
            </select>
          </div>

          <div>
            <label className="form-label">Frame Rate</label>
            <select
              value={settings.fps}
              onChange={(e) => setSettings({ ...settings, fps: Number(e.target.value) })}
              className="form-input"
            >
              <option value={24}>24 FPS</option>
              <option value={30}>30 FPS</option>
              <option value={60}>60 FPS</option>
            </select>
          </div>

          <div>
            <label className="form-label">Quality</label>
            <select
              value={settings.quality}
              onChange={(e) => setSettings({ ...settings, quality: Number(e.target.value) })}
              className="form-input"
            >
              <option value={50}>50% (Fast)</option>
              <option value={75}>75% (Balanced)</option>
              <option value={100}>100% (Best)</option>
            </select>
          </div>

          <div>
            <label className="form-label">Scale</label>
            <select
              value={settings.scale}
              onChange={(e) => setSettings({ ...settings, scale: Number(e.target.value) })}
              className="form-input"
            >
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={1.5}>1.5x</option>
              <option value={2}>2x</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
            {error}
          </div>
        )}

        <button
          onClick={startRender}
          disabled={loading}
          className="w-full btn btn-primary flex items-center justify-center space-x-2"
        >
          <Play className="w-4 h-4" />
          <span>{loading ? 'Starting Render...' : 'Start Render'}</span>
        </button>
      </div>

      {/* Render History */}
      <div className="flex-1 overflow-auto border-t">
        <div className="p-4">
          <h4 className="font-medium text-sm text-gray-700 mb-3">Recent Renders</h4>
          
          {renders.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <Play className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No renders yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {renders.map((render) => (
                <div key={render.id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(render.status)}
                      <span className="text-sm font-medium">
                        Render #{render.id.slice(-6)}
                      </span>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs ${getStatusColor(render.status)}`}>
                      {render.status}
                    </span>
                  </div>

                  {render.status === 'PROCESSING' && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>Progress</span>
                        <span>{Math.round(render.progress)}%</span>
                      </div>
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${render.progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {render.status === 'COMPLETED' && render.resultUrl && (
                    <button
                      onClick={() => downloadRender(render.id)}
                      className="w-full btn btn-success text-sm flex items-center justify-center space-x-2 mt-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </button>
                  )}

                  {render.status === 'FAILED' && render.error && (
                    <div className="text-xs text-red-600 mt-2">
                      Error: {render.error}
                    </div>
                  )}

                  <div className="text-xs text-gray-500 mt-2">
                    {new Date(render.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
