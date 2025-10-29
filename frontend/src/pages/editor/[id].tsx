import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Player } from '@remotion/lambda';
import { VideoComposition } from '../../remotion/VideoComposition';
import { TimelineData, Project, RenderSettings } from '../../types/timeline';
import { TimelineEditor } from '../../components/TimelineEditor';
import { AssetPanel } from '../../components/AssetPanel';
import { RenderPanel } from '../../components/RenderPanel';
import { Save, Play, Pause, Square, Upload } from 'lucide-react';

export default function Editor() {
  const router = useRouter();
  const { id } = router.query;
  const [project, setProject] = useState<Project | null>(null);
  const [timelineData, setTimelineData] = useState<TimelineData>({
    tracks: [],
    duration: 10,
    fps: 30,
    width: 1080,
    height: 1920
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchProject();
    }
  }, [id]);

  const fetchProject = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch(`/api/projects/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProject(data);
        setTimelineData(data.json || {
          tracks: [],
          duration: 10,
          fps: 30,
          width: 1080,
          height: 1920
        });
      } else if (response.status === 401) {
        router.push('/login');
      } else {
        setError('Failed to load project');
      }
    } catch (err) {
      setError('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const saveProject = async () => {
    if (!project) return;

    setSaving(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`/api/projects/${project.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          json: timelineData
        }),
      });

      if (response.ok) {
        console.log('Project saved successfully');
      } else {
        setError('Failed to save project');
      }
    } catch (err) {
      setError('Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  const handleTimelineChange = useCallback((newTimelineData: TimelineData) => {
    setTimelineData(newTimelineData);
  }, []);

  const handleTimeChange = useCallback((time: number) => {
    setCurrentTime(time);
  }, []);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="btn btn-primary"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{project?.name || 'Editor'} - CloneKap</title>
        <meta name="description" content="Edit your video project" />
      </Head>

      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-4">
                <h1 className="text-xl font-semibold text-gray-900">
                  {project?.name || 'Untitled Project'}
                </h1>
                <button
                  onClick={saveProject}
                  disabled={saving}
                  className="btn btn-secondary flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePlayPause}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  onClick={handleStop}
                  className="btn btn-secondary flex items-center space-x-2"
                >
                  <Square className="w-4 h-4" />
                  <span>Stop</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 flex">
          {/* Left Panel - Assets */}
          <div className="w-80 bg-white border-r">
            <AssetPanel
              onAssetSelect={(asset) => {
                // Handle asset selection
                console.log('Asset selected:', asset);
              }}
            />
          </div>

          {/* Center Panel - Preview */}
          <div className="flex-1 flex flex-col">
            <div className="flex-1 bg-black flex items-center justify-center p-4">
              <div className="video-player" style={{ width: '100%', maxWidth: '400px' }}>
                <Player
                  component={VideoComposition}
                  durationInFrames={timelineData.duration * timelineData.fps}
                  fps={timelineData.fps}
                  width={timelineData.width}
                  height={timelineData.height}
                  controls
                  playing={isPlaying}
                  currentTime={currentTime}
                  onTimeUpdate={handleTimeChange}
                  inputProps={{
                    projectId: project?.id || '',
                    timelineData
                  }}
                />
              </div>
            </div>

            {/* Bottom Panel - Timeline */}
            <div className="h-64 bg-white border-t">
              <TimelineEditor
                timelineData={timelineData}
                currentTime={currentTime}
                onTimelineChange={handleTimelineChange}
                onTimeChange={handleTimeChange}
              />
            </div>
          </div>

          {/* Right Panel - Render Settings */}
          <div className="w-80 bg-white border-l">
            <RenderPanel
              projectId={project?.id || ''}
              onRenderStart={(settings) => {
                console.log('Starting render with settings:', settings);
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
