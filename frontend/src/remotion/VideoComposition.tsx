import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from '@remotion/lambda';
import { TimelineData, Track, TrackItem } from '../types/timeline';

interface VideoCompositionProps {
  projectId: string;
  timelineData: TimelineData;
}

export const VideoComposition: React.FC<VideoCompositionProps> = ({
  projectId,
  timelineData
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // Calculate current time in seconds
  const currentTime = frame / fps;

  // Render tracks
  const renderTracks = () => {
    return timelineData.tracks.map((track, trackIndex) => (
      <div key={trackIndex} className="track">
        {renderTrackItems(track, currentTime)}
      </div>
    ));
  };

  // Render track items
  const renderTrackItems = (track: Track, currentTime: number) => {
    return track.items
      .filter(item => {
        const startTime = item.startTime;
        const endTime = startTime + (item.duration || 0);
        return currentTime >= startTime && currentTime <= endTime;
      })
      .map((item, itemIndex) => (
        <div key={itemIndex} className="track-item">
          {renderTrackItem(item, currentTime)}
        </div>
      ));
  };

  // Render individual track item
  const renderTrackItem = (item: TrackItem, currentTime: number) => {
    const startTime = item.startTime;
    const duration = item.duration || 0;
    const progress = Math.min(1, Math.max(0, (currentTime - startTime) / duration));

    switch (item.type) {
      case 'video':
        return (
          <VideoItem
            item={item}
            progress={progress}
            currentTime={currentTime}
          />
        );
      case 'audio':
        return (
          <AudioItem
            item={item}
            progress={progress}
            currentTime={currentTime}
          />
        );
      case 'text':
        return (
          <TextItem
            item={item}
            progress={progress}
            currentTime={currentTime}
          />
        );
      case 'image':
        return (
          <ImageItem
            item={item}
            progress={progress}
            currentTime={currentTime}
          />
        );
      default:
        return null;
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <div className="composition" style={{ width, height }}>
        {renderTracks()}
      </div>
    </AbsoluteFill>
  );
};

// Video Item Component
const VideoItem: React.FC<{
  item: TrackItem;
  progress: number;
  currentTime: number;
}> = ({ item, progress, currentTime }) => {
  const { width, height } = useVideoConfig();
  
  // Apply animations based on item properties
  const scale = interpolate(progress, [0, 1], [item.scale || 1, item.scale || 1]);
  const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: item.y || 0,
        left: item.x || 0,
        width: item.width || width,
        height: item.height || height,
        transform: `scale(${scale})`,
        opacity,
        zIndex: item.zIndex || 1,
      }}
    >
      {item.src && (
        <video
          src={item.src}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          muted
          autoPlay
        />
      )}
    </div>
  );
};

// Audio Item Component
const AudioItem: React.FC<{
  item: TrackItem;
  progress: number;
  currentTime: number;
}> = ({ item }) => {
  return (
    <audio
      src={item.src}
      style={{ display: 'none' }}
      autoPlay
      loop={item.loop || false}
    />
  );
};

// Text Item Component
const TextItem: React.FC<{
  item: TrackItem;
  progress: number;
  currentTime: number;
}> = ({ item, progress }) => {
  const { width, height } = useVideoConfig();
  
  // Apply text animations
  const scale = interpolate(progress, [0, 0.1, 0.9, 1], [0.8, 1, 1, 0.8]);
  const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: item.y || height / 2,
        left: item.x || 0,
        width: item.width || width,
        height: item.height || 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${scale})`,
        opacity,
        zIndex: item.zIndex || 2,
        color: item.color || '#fff',
        fontSize: item.fontSize || 48,
        fontFamily: item.fontFamily || 'Arial, sans-serif',
        fontWeight: item.fontWeight || 'bold',
        textAlign: 'center',
        textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
      }}
    >
      {item.text}
    </div>
  );
};

// Image Item Component
const ImageItem: React.FC<{
  item: TrackItem;
  progress: number;
  currentTime: number;
}> = ({ item, progress }) => {
  const { width, height } = useVideoConfig();
  
  // Apply image animations
  const scale = interpolate(progress, [0, 0.1, 0.9, 1], [0.8, 1, 1, 0.8]);
  const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: item.y || 0,
        left: item.x || 0,
        width: item.width || width,
        height: item.height || height,
        transform: `scale(${scale})`,
        opacity,
        zIndex: item.zIndex || 1,
      }}
    >
      {item.src && (
        <img
          src={item.src}
          alt={item.alt || ''}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      )}
    </div>
  );
};
