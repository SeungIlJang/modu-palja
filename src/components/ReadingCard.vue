<script setup>defineProps({reading:{type:Object,required:true}, eyebrow:{type:String,default:''}})</script>
<template><section class="card reading-card"><span v-if="eyebrow" class="eyebrow">{{eyebrow}}</span><h3>{{reading.title}}</h3><p>{{reading.text}}</p><div class="source-box"><span>원문</span><p lang="ko">{{reading.original}}</p><small>{{reading.source}}</small></div></section></template>
