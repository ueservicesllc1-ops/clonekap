import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Plus, Play, Upload, Settings } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  renders: Array<{
    id: string;
    status: string;
    createdAt: string;
  }>;
}

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch('/api/projects', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProjects(data.projects || []);
      } else if (response.status === 401) {
        router.push('/login');
      } else {
        setError('Failed to load projects');
      }
    } catch (err) {
      setError('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const createNewProject = () => {
    router.push('/editor');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>CloneKap - Video Editor</title>
        <meta name="description" content="Create amazing videos with AI-powered tools" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-gray-900">CloneKap</h1>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={createNewProject}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Project</span>
                </button>
                <button className="btn btn-secondary">
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Projects</h2>
            <p className="text-gray-600">Create and edit amazing videos with AI-powered tools</p>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Play className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No projects yet</h3>
              <p className="text-gray-600 mb-6">Get started by creating your first video project</p>
              <button
                onClick={createNewProject}
                className="btn btn-primary flex items-center space-x-2 mx-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Create Project</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <div key={project.id} className="card hover:shadow-lg transition-shadow">
                  <div className="card-header">
                    <h3 className="card-title">{project.name}</h3>
                    {project.description && (
                      <p className="text-gray-600 text-sm mt-1">{project.description}</p>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>Created {new Date(project.createdAt).toLocaleDateString()}</span>
                      <span>Updated {new Date(project.updatedAt).toLocaleDateString()}</span>
                    </div>

                    {project.renders.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-medium text-gray-900">Recent Renders</h4>
                        {project.renders.slice(0, 2).map((render) => (
                          <div key={render.id} className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Render #{render.id.slice(-6)}</span>
                            <span className={`px-2 py-1 rounded text-xs ${
                              render.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                              render.status === 'PROCESSING' ? 'bg-blue-100 text-blue-800' :
                              render.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {render.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <Link href={`/editor/${project.id}`}>
                        <button className="btn btn-primary flex-1">
                          <Play className="w-4 h-4 mr-2" />
                          Edit
                        </button>
                      </Link>
                      <Link href={`/projects/${project.id}`}>
                        <button className="btn btn-secondary">
                          View
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
}
