import React, { useState } from 'react';
import { Image } from '@/components/design/native';
import { fansApi, type Post } from '@/services/cloud/fans';

interface PostPictureProps {
  post: Pick<Post, 'id'>;
  width: number;
  height: number;
}

/** The picture of a selfie, which the server gives to this account only. */
export const PostPicture = ({ post, width, height }: PostPictureProps) => {
  const [tries, setTries] = useState(0);
  return (
    <Image
      // The session may have expired: any other request renews it
      key={tries}
      source={fansApi.pictureOf(post.id)}
      onError={() => {
        if (tries === 0) {
          fansApi.me().then(
            () => setTries(1),
            () => undefined
          );
        }
      }}
      style={{ height, width }}
      resizeMode="cover"
      accessible={false}
    />
  );
};
