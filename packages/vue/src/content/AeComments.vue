<script setup lang="ts">
import type { AeReactionItem } from "@applied-entropy/core/content";
import { useId } from "vue";
import AeAvatar from "../AeAvatar.vue";
import AeReactions from "./AeReactions.vue";

export interface AeCommentItem {
  id: string;
  author: string;
  avatarInitials?: string;
  avatarSrc?: string;
  avatarAccent?: boolean;
  time?: string;
  datetime?: string;
  body: string;
  reactions?: readonly AeReactionItem[];
  replies?: readonly AeCommentItem[];
  showReply?: boolean;
}

export interface AeCommentsProps {
  comments?: readonly AeCommentItem[];
  replyLabel?: string;
}

withDefaults(defineProps<AeCommentsProps>(), {
  comments: () => [],
  replyLabel: "Reply",
});

const emit = defineEmits<{
  react: [detail: { commentId: string; id: string; pressed: boolean; count: number }];
  reply: [commentId: string];
}>();

const idPrefix = useId();
</script>

<template>
  <ul class="ae-comments">
    <slot>
      <li v-for="comment in comments" :key="comment.id">
        <article class="ae-comment" :aria-labelledby="`${idPrefix}-${comment.id}`">
          <AeAvatar
            size="sm"
            :name="comment.author"
            :initials="comment.avatarInitials"
            :src="comment.avatarSrc"
            :accent="comment.avatarAccent"
            aria-hidden="true"
          />
          <div>
            <div class="ae-comment__head">
              <span :id="`${idPrefix}-${comment.id}`" class="ae-comment__author">
                {{ comment.author }}
              </span>
              <time v-if="comment.time" :datetime="comment.datetime">{{ comment.time }}</time>
            </div>
            <p class="ae-comment__body">{{ comment.body }}</p>
            <div
              v-if="(comment.reactions && comment.reactions.length > 0) || comment.showReply"
              class="ae-comment__actions"
            >
              <AeReactions
                v-if="comment.reactions && comment.reactions.length > 0"
                :items="comment.reactions"
                @toggle="emit('react', { commentId: comment.id, ...$event })"
              />
              <button
                v-if="comment.showReply"
                class="ae-btn ae-btn--quiet ae-btn--sm"
                type="button"
                @click="emit('reply', comment.id)"
              >
                {{ replyLabel }}
              </button>
            </div>
          </div>

          <ul v-if="comment.replies && comment.replies.length > 0" class="ae-comment__replies">
            <li v-for="reply in comment.replies" :key="reply.id">
              <article class="ae-comment" :aria-labelledby="`${idPrefix}-${reply.id}`">
                <AeAvatar
                  size="xs"
                  :name="reply.author"
                  :initials="reply.avatarInitials"
                  :src="reply.avatarSrc"
                  :accent="reply.avatarAccent"
                  aria-hidden="true"
                />
                <div>
                  <div class="ae-comment__head">
                    <span :id="`${idPrefix}-${reply.id}`" class="ae-comment__author">
                      {{ reply.author }}
                    </span>
                    <time v-if="reply.time" :datetime="reply.datetime">{{ reply.time }}</time>
                  </div>
                  <p class="ae-comment__body">{{ reply.body }}</p>
                  <div
                    v-if="(reply.reactions && reply.reactions.length > 0) || reply.showReply"
                    class="ae-comment__actions"
                  >
                    <AeReactions
                      v-if="reply.reactions && reply.reactions.length > 0"
                      :items="reply.reactions"
                      @toggle="emit('react', { commentId: reply.id, ...$event })"
                    />
                    <button
                      v-if="reply.showReply"
                      class="ae-btn ae-btn--quiet ae-btn--sm"
                      type="button"
                      @click="emit('reply', reply.id)"
                    >
                      {{ replyLabel }}
                    </button>
                  </div>
                </div>
              </article>
            </li>
          </ul>
        </article>
      </li>
    </slot>
  </ul>
</template>
