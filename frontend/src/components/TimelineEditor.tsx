import React, { useState, useRef, useEffect } from 'react';
import { TimelineData } from '../types/timeline';

interface TimelineEditorProps {
  timelineData: TimelineData;
  currentTime: number;
  onTimelineChange: (timelineData: TimelineData) => void;
  onTimeChange: (time: number) => void;
}

export const TimelineEditor: React.FC<TimelineEditorProps> = ({
  timelineData,
  currentTime,
  onTimelineChange,
  onTimeChange
}) => {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const timelineRef = useRef<HTMLDivElement>(null);

  const pixelsPerSecond = 100; // 100 pixels per second
  const timelineWidth = timelineData.duration * pixelsPerSecond;

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current) return;

    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = x / pixelsPerSecond;
    
    onTimeChange(Math.max(0, Math.min(time, timelineData.duration)));
  };

  const handleItemDrag = (itemId: string, newStartTime: number) => {
    const newTimelineData = { ...timelineData };
    
    newTimelineData.tracks.forEach(track => {
      track.items.forEach(item => {
        if (item.id === itemId) {
          item.startTime = Math.max(0, newStartTime);
        }
      });
    });
    
    onTimelineChange(newTimelineData);
  };

  const handleItemResize = (itemId: string, newDuration: number) => {
    const newTimelineData = { ...timelineData };
    
    newTimelineData.tracks.forEach(track => {
      track.items.forEach(item => {
        if (item.id === itemId) {
          item.duration = Math.max(0.1, newDuration);
        }
      });
    });
    
    onTimelineChange(newTimelineData);
  };

  const addTrack = () => {
    const newTrack = {
      id: `track-${Date.now()}`,
      name: `Track ${timelineData.tracks.length + 1}`,
      type: 'video' as const,
      items: [],
      visible: true,
      locked: false,
      volume: 1
    };
    
    onTimelineChange({
      ...timelineData,
      tracks: [...timelineData.tracks, newTrack]
    });
  };

  const addItem = (trackId: string, type: 'video' | 'audio' | 'text' | 'image') => {
    const newItem = {
      id: `item-${Date.now()}`,
      type,
      startTime: currentTime,
      duration: 5,
      text: type === 'text' ? 'New Text' : '',
      x: 0,
      y: 0,
      width: 1080,
      height: 1920,
      zIndex: 1
    };
    
    const newTimelineData = { ...timelineData };
    const track = newTimelineData.tracks.find(t => t.id === trackId);
    if (track) {
      track.items.push(newItem);
      onTimelineChange(newTimelineData);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Timeline Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="text-lg font-semibold">Timeline</h3>
        <div className="flex space-x-2">
          <button
            onClick={addTrack}
            className="btn btn-primary text-sm"
          >
            Add Track
          </button>
        </div>
      </div>

      {/* Timeline Ruler */}
      <div className="px-4 py-2 border-b bg-gray-50">
        <div className="relative h-6">
          {Array.from({ length: Math.ceil(timelineData.duration) }, (_, i) => (
            <div
              key={i}
              className="absolute text-xs text-gray-600"
              style={{ left: i * pixelsPerSecond }}
            >
              {i}s
            </div>
          ))}
        </div>
      </div>

      {/* Timeline Content */}
      <div className="flex-1 overflow-auto">
        <div className="relative">
          {/* Playhead */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
            style={{ left: currentTime * pixelsPerSecond }}
          />
          
          {/* Timeline Container */}
          <div
            ref={timelineRef}
            className="relative cursor-pointer"
            style={{ width: timelineWidth, minHeight: '200px' }}
            onClick={handleTimelineClick}
          >
            {timelineData.tracks.map((track, trackIndex) => (
              <TrackRow
                key={track.id}
                track={track}
                trackIndex={trackIndex}
                pixelsPerSecond={pixelsPerSecond}
                selectedItem={selectedItem}
                onItemSelect={setSelectedItem}
                onItemDrag={handleItemDrag}
                onItemResize={handleItemResize}
                onAddItem={addItem}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface TrackRowProps {
  track: any;
  trackIndex: number;
  pixelsPerSecond: number;
  selectedItem: string | null;
  onItemSelect: (itemId: string | null) => void;
  onItemDrag: (itemId: string, newStartTime: number) => void;
  onItemResize: (itemId: string, newDuration: number) => void;
  onAddItem: (trackId: string, type: 'video' | 'audio' | 'text' | 'image') => void;
}

const TrackRow: React.FC<TrackRowProps> = ({
  track,
  trackIndex,
  pixelsPerSecond,
  selectedItem,
  onItemSelect,
  onItemDrag,
  onItemResize,
  onAddItem
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, startTime: 0 });

  const handleItemMouseDown = (e: React.MouseEvent, item: any) => {
    e.stopPropagation();
    onItemSelect(item.id);
    setIsDragging(true);
    setDragStart({
      x: e.clientX,
      startTime: item.startTime
    });
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !selectedItem) return;
    
    const deltaX = e.clientX - dragStart.x;
    const deltaTime = deltaX / pixelsPerSecond;
    const newStartTime = dragStart.startTime + deltaTime;
    
    onItemDrag(selectedItem, newStartTime);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart, selectedItem, pixelsPerSecond]);

  return (
    <div className="border-b">
      {/* Track Header */}
      <div className="flex items-center h-12 px-4 bg-gray-50">
        <div className="flex-1">
          <h4 className="font-medium text-sm">{track.name}</h4>
        </div>
        <div className="flex space-x-1">
          <button
            onClick={() => onAddItem(track.id, 'video')}
            className="btn btn-secondary text-xs"
          >
            Video
          </button>
          <button
            onClick={() => onAddItem(track.id, 'audio')}
            className="btn btn-secondary text-xs"
          >
            Audio
          </button>
          <button
            onClick={() => onAddItem(track.id, 'text')}
            className="btn btn-secondary text-xs"
          >
            Text
          </button>
          <button
            onClick={() => onAddItem(track.id, 'image')}
            className="btn btn-secondary text-xs"
          >
            Image
          </button>
        </div>
      </div>

      {/* Track Items */}
      <div className="relative h-16">
        {track.items.map((item: any) => (
          <TimelineItem
            key={item.id}
            item={item}
            pixelsPerSecond={pixelsPerSecond}
            isSelected={selectedItem === item.id}
            onMouseDown={(e) => handleItemMouseDown(e, item)}
          />
        ))}
      </div>
    </div>
  );
};

interface TimelineItemProps {
  item: any;
  pixelsPerSecond: number;
  isSelected: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
}

const TimelineItem: React.FC<TimelineItemProps> = ({
  item,
  pixelsPerSecond,
  isSelected,
  onMouseDown
}) => {
  const left = item.startTime * pixelsPerSecond;
  const width = item.duration * pixelsPerSecond;

  const getItemColor = (type: string) => {
    switch (type) {
      case 'video': return 'bg-blue-500';
      case 'audio': return 'bg-green-500';
      case 'text': return 'bg-yellow-500';
      case 'image': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div
      className={`absolute top-2 h-12 rounded cursor-move select-none ${
        getItemColor(item.type)
      } ${isSelected ? 'ring-2 ring-blue-300' : ''}`}
      style={{
        left,
        width: Math.max(20, width),
        minWidth: 20
      }}
      onMouseDown={onMouseDown}
    >
      <div className="p-2 text-white text-xs truncate">
        {item.type === 'text' ? item.text : item.type}
      </div>
    </div>
  );
};
