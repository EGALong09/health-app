<script setup lang="ts">
defineProps<{
    title: string;
    subTitle?: string;
}>();
</script>

<template>
    <div class="backPage">
        <div class="color"></div>
        <div class="color"></div>
        <div class="color"></div>
        <div class="color"></div>

        <div class="box">
            <div class="square" style="--i: 0"></div>
            <div class="square" style="--i: 1"></div>
            <div class="square" style="--i: 2"></div>
            <div class="square" style="--i: 3"></div>
            <div class="square" style="--i: 4"></div>
        </div>

        <div class="upBox">
            <div class="title-area">
                <p v-if="subTitle">{{ subTitle }}</p>
                {{ title }}
                <div class="titleLine"></div>
            </div>

            <div class="infoIn">
                <slot></slot>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
html,
body,
#app {
    overflow: hidden;
}

.backPage {
    height: 100vh;
    width: 100vw;
    overflow: hidden;
    display: flex;
    justify-content: center;
    background: linear-gradient(1deg, #edfeff 0%, #ffffff 100%);
    position: relative;

    .color {
        position: absolute;
        filter: blur(80px);
        &:nth-child(1) {
            width: 100%;
            height: 36%;
            background: #ff557f;
        }
        &:nth-child(2) {
            margin-left: 10%;
            bottom: 25%;
            width: 90%;
            height: 50%;
            background: #9dff00;
        }
        &:nth-child(3) {
            margin-left: 10%;
            bottom: 35%;
            width: 70%;
            height: 40%;
            background: #21daff;
        }
        &:nth-child(4) {
            margin-right: 40%;
            bottom: 0;
            width: 60%;
            height: 30%;
            background: #57f4ff;
        }
    }

    .box {
        position: relative;
        width: 100%;
        height: 100%;
        z-index: 1;
        .square {
            position: absolute;
            background: rgba(255, 255, 255, 0.1);
            filter: blur(2px);
            box-shadow: 0 25px 45px rgba(0, 0, 0, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.5);
            border-radius: 10px;
            animation: float 5s ease-in-out infinite;
            animation-delay: calc(-1s * var(--i));
            // 位置样式保留你原来的...
            &:nth-child(1) {
                width: 100px;
                height: 90px;
                top: 50px;
                left: -20px;
            }
            &:nth-child(2) {
                width: 115px;
                height: 100px;
                top: 180px;
                left: 80%;
            }
            &:nth-child(3) {
                width: 215px;
                height: 200px;
                top: 250px;
                left: 100px;
            }
            &:nth-child(4) {
                width: 100px;
                height: 125px;
                bottom: 200px;
                left: 25px;
            }
            &:nth-child(5) {
                width: 125px;
                height: 115px;
                bottom: 50px;
                left: 100px;
            }
        }
    }
}

.upBox {
    position: absolute;
    z-index: 10;
    width: 80%;
    height: 80%;
    top: 10%;

    .title-area {
        text-align: left;
        color: #fff;
        margin: rpx(40) rpx(20) rpx(60) rpx(20);
        font-weight: bold;
        font-size: rpx(48);
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

        p {
            font-size: rpx(60);
            margin: 0 0 rpx(10);
        }
        .titleLine {
            width: rpx(200);
            height: rpx(8);
            border-bottom: rpx(8) solid #ffffff;
            border-radius: rpx(4);
        }
    }
}

@keyframes float {
    0%,
    100% {
        transform: translateY(-20px);
    }
    50% {
        transform: translateY(20px);
    }
}
</style>
