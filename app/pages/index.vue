<template>
  <u-container>
    <u-card>
      <template #header>
        <h3 class="text-lg mb-4">Lista de Posts</h3>

        <div class="w-full">
          <u-form-field label="O que deseja buscar?" :ui="{ label: 'mb-2'}">
            <u-textarea v-model="message"  class="w-full" :rows="3" autoresize @keyup.enter="handleSearch"/>
          </u-form-field>
        </div>

        <div v-if="posts.length" class="grid grid-cols-3">
          <u-card v-for="post in posts" :key="post.id">
            <h4 class="text-lg">{{ post.title }}</h4>
            <h5 class="text-sm italic">Criado por: {{  post.author }}</h5>
            <small class="text-xs italic">{{  post.createdAt }}</small>
            <p class="text-md">
              {{  post.content }}
            </p>
          </u-card>
        </div>
      </template>
      

    </u-card>
  </u-container>
</template>

<script lang="ts" setup>

const message = ref<string>();
const posts = ref<any>([]);

const handleSearch = async () => {
  const response = await $fetch<any>("/api/posts", { params: { message: message.value }})

  posts.value = response?.posts || []
}
</script>