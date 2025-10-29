import { Composition } from '@remotion/lambda';
import { VideoComposition } from './VideoComposition';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VideoComposition"
        component={VideoComposition}
        durationInFrames={300} // 10 seconds at 30fps
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          projectId: '',
          timelineData: {
            tracks: [],
            duration: 10,
            fps: 30
          }
        }}
      />
    </>
  );
};
